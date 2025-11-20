// --- Data for countries / states / cities (small sample)
const locationData = {
  "IN": {
    "GJ": ["Vadodara","Ahmedabad","Surat"],
    "MH": ["Mumbai","Pune","Nagpur"]
  },
  "US": {
    "CA": ["Los Angeles","San Francisco","San Diego"],
    "NY": ["New York","Buffalo"]
  },
  "GB": {
    "ENG": ["London","Manchester"],
    "SCT": ["Edinburgh"]
  }
};

// disposable domains list (small sample; extend as needed)
const disposableDomains = ["tempmail.com","mailinator.com","10minutemail.com","disposablemail.com"];

// helpers
const get = id => document.getElementById(id);
const setError = (el, msg) => {
  el.classList.add('error');
  const err = get('err-' + el.id);
  if (err) err.textContent = msg;
};
const clearError = (el) => {
  el.classList.remove('error');
  const err = get('err-' + el.id);
  if (err) err.textContent = '';
};

function emailIsDisposable(email){
  if(!email) return false;
  const domain = email.split("@")[1] || "";
  return disposableDomains.includes(domain.toLowerCase());
}

function passwordStrength(pwd){
  let score = 0;
  if(pwd.length >= 8) score++;
  if(/[A-Z]/.test(pwd)) score++;
  if(/[0-9]/.test(pwd)) score++;
  if(/[\W_]/.test(pwd)) score++;
  return score; // 0..4
}

// fill state select based on country
function populateStates(){
  const country = get('country').value;
  const stateSel = get('state');
  stateSel.innerHTML = '<option value="">Select state</option>';
  get('city').innerHTML = '<option value="">Select city</option>';
  if(!country) return;
  const states = locationData[country] || {};
  for(const code in states){
    const opt = document.createElement('option');
    opt.value = code;
    opt.textContent = code;
    stateSel.appendChild(opt);
  }
}

// populate cities when state changes
function populateCities(){
  const country = get('country').value;
  const state = get('state').value;
  const citySel = get('city');
  citySel.innerHTML = '<option value="">Select city</option>';
  if(!country || !state) return;
  const cities = locationData[country][state] || [];
  cities.forEach(c => {
    const o = document.createElement('option'); o.value = c; o.textContent = c; citySel.appendChild(o);
  });
}

// validate single field (basic)
function validateField(el){
  const id = el.id;
  let valid = true;
  clearError(el);

  if(el.hasAttribute('required') || (el.getAttribute('type') === 'radio' && el.name === 'gender')){
    if(el.type === 'radio' || el.name === 'gender'){
      // radio group
      const checked = document.querySelector('input[name="gender"]:checked');
      if(!checked){ setError(get('gender' /* fake id */) || el, 'Select gender'); valid=false; }
    } else if(!el.value.trim()){
      setError(el, 'This field is required'); valid = false;
    }
  }

  if(id === 'email' && el.value.trim()){
    const v = el.value.trim();
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if(!re.test(v)){ setError(el,'Enter a valid email'); valid=false; }
    else if(emailIsDisposable(v)){ setError(el,'Disposable email not allowed'); valid=false; }
  }

  if(id === 'phone' && el.value.trim()){
    const country = get('country').value;
    const v = el.value.trim();
    // require +countryCode prefix if country selected: simple mapping
    const prefixMap = { IN: '+91', US: '+1', GB: '+44' };
    if(country && prefixMap[country]){
      if(!v.startsWith(prefixMap[country])){ setError(el, `Phone must start with ${prefixMap[country]}`); valid=false; }
    } else {
      if(!/^\+\d+/.test(v)){ setError(el,'Phone must start with country code like +91'); valid=false;}
    }
  }

  if(id === 'password'){
    const v = el.value;
    if(v.length < 6){ setError(el,'Password must be at least 6 characters'); valid=false; }
  }

  if(id === 'confirmPassword'){
    const v = el.value;
    if(v !== get('password').value){ setError(el,'Passwords do not match'); valid=false; }
  }

  if(id === 'terms'){
    if(!get('terms').checked){ setError(get('terms'), 'You must accept terms'); valid=false; }
    else clearError(get('terms'));
  }

  return valid;
}

function validateForm(){
  const form = get('regForm');
  const requiredIds = ['firstName','lastName','email','phone','gender','country','state','city','password','confirmPassword','terms'];
  let allValid = true;
  // clear top messages
  get('form-messages').innerHTML = '';

  // manual check for radio gender
  const genderChecked = document.querySelector('input[name="gender"]:checked');
  if(!genderChecked){ allValid = false; get('err-gender').textContent = 'Select gender'; }

  requiredIds.forEach(id => {
    if(id === 'gender') return;
    const el = get(id);
    if(el){
      const ok = validateField(el);
      if(!ok) allValid = false;
    }
  });

  // password strength required to be at least medium (score >=2)
  const score = passwordStrength(get('password').value);
  if(score < 2){ setError(get('password'),'Password too weak'); allValid = false; }

  // disable/enable submit button
  get('submitBtn').disabled = !allValid;
  return allValid;
}

// set up event listeners
window.addEventListener('DOMContentLoaded', ()=>{
  // country/state change
  get('country').addEventListener('change', ()=>{
    populateStates();
    validateForm();
  });
  get('state').addEventListener('change', ()=>{ populateCities(); validateForm(); });
  get('city').addEventListener('change', validateForm);

  // fields to validate on input/blur
  ['firstName','lastName','email','phone','password','confirmPassword','terms'].forEach(id=>{
    const el = get(id);
    if(!el) return;
    el.addEventListener('input', e => {
      if(id === 'password'){
        const sc = passwordStrength(e.target.value);
        get('pwdMeter').value = sc;
        const txt = ['Very weak','Weak','Medium','Strong','Very strong'][sc] || '';
        get('pwdStrength').textContent = txt;
      }
      validateField(el);
      validateForm();
    });
    el.addEventListener('blur', () => { validateField(el); validateForm();});
  });

  // radio gender changes
  document.querySelectorAll('input[name="gender"]').forEach(r => r.addEventListener('change', validateForm));

  // form submit
  get('regForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const ok = validateForm();
    if(!ok){
      const top = document.createElement('div');
      top.className = 'error';
      top.textContent = 'Please fix errors before submitting.';
      get('form-messages').appendChild(top);
      return;
    }

    // simulate submission (or perform fetch to backend)
    get('form-messages').innerHTML = '';
    const success = document.createElement('div');
    success.className = 'success';
    success.textContent = 'Registration Successful! Your profile has been submitted successfully.';
    get('form-messages').appendChild(success);

    // reset form
    get('regForm').reset();
    get('pwdMeter').value = 0;
    get('pwdStrength').textContent = '';
    get('submitBtn').disabled = true;
  });

  // initial populate
  populateStates();
  populateCities();
  validateForm();
});
