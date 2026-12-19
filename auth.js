import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./supabase-config.js";

const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("PASTE_") && SUPABASE_ANON_KEY && !SUPABASE_ANON_KEY.includes("PASTE_");
const supabase = configured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
const $ = (id) => document.getElementById(id);
const message = $("message");
function showMessage(text, type="success") { message.textContent=text; message.className=`message show ${type}`; }
function clearMessage(){message.textContent="";message.className="message";}
document.querySelectorAll(".tab").forEach(tab=>tab.addEventListener("click",()=>{
  document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active",t===tab));
  $("loginForm").classList.toggle("hidden",tab.dataset.tab!=="login");
  $("registerForm").classList.toggle("hidden",tab.dataset.tab!=="register");
  clearMessage();
}));
function requireSetup(){if(!supabase){showMessage("Setup needed: add your Supabase project URL and public anon/publishable key in supabase-config.js, then try again.","error");return false;}return true;}

$("registerForm").addEventListener("submit",async e=>{
  e.preventDefault();clearMessage();if(!requireSetup())return;
  const full_name=$("fullName").value.trim(), campus_id=$("campusId").value.trim(), role=$("role").value;
  const email=$("registerEmail").value.trim().toLowerCase(), password=$("registerPassword").value;
  if(campus_id.length<4){showMessage("Please check your university ID and enter it correctly.","error");return;}
  const button=$("registerForm").querySelector(".submit");button.disabled=true;button.textContent="Creating account…";
  try{
    const {data,error}=await supabase.auth.signUp({email,password,options:{data:{full_name,campus_id,requested_role:role}}});
    if(error)throw error;
    if(data.user){
      showMessage("Registration submitted. Check your email for a verification link. Your campus identity and requested account type must be approved before restricted campus features are enabled.");
      $("registerForm").reset();
    }else{showMessage("Please check your email to continue verification.");}
  }catch(err){showMessage(err.message||"Registration could not be completed.","error");}
  finally{button.disabled=false;button.textContent="Create account →";}
});

$("loginForm").addEventListener("submit",async e=>{
  e.preventDefault();clearMessage();if(!requireSetup())return;
  const email=$("loginEmail").value.trim().toLowerCase(),password=$("loginPassword").value;
  const button=$("loginForm").querySelector(".submit");button.disabled=true;button.textContent="Signing in…";
  try{
    const {data,error}=await supabase.auth.signInWithPassword({email,password});
    if(error)throw error;
    const {data:profile,error:profileError}=await supabase.from("profiles").select("full_name,role,verification_status").eq("id",data.user.id).maybeSingle();
    if(profileError)throw profileError;
    if(!profile){showMessage("You are signed in, but your profile is still being prepared. Contact the platform administrator.","error");return;}
    if(profile.verification_status!=="verified"){showMessage("Signed in, but your campus identity is still awaiting verification. Some features remain locked.");return;}
    showMessage(`Welcome back, ${profile.full_name||"FUASK CONNECT member"}! Your ${profile.role} account is verified.`);
  }catch(err){showMessage(err.message||"Sign-in failed.","error");}
  finally{button.disabled=false;button.textContent="Sign in →";}
});

$("resetPassword").addEventListener("click",async()=>{
  clearMessage();if(!requireSetup())return;
  const email=$("loginEmail").value.trim().toLowerCase();
  if(!email){showMessage("Enter your email address first, then select Forgot password.","error");return;}
  try{const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+"/auth.html"});if(error)throw error;showMessage("If an account exists for that email, a password reset link has been sent.");}
  catch(err){showMessage(err.message||"Password reset could not be requested.","error");}
});
