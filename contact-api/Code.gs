const OWNER_EMAIL = 'guptaishwor949@gmail.com';
const OTP_TTL_SECONDS = 600;
const VERIFY_TOKEN_TTL_SECONDS = 600;
const MAX_OTP_ATTEMPTS = 5;
const SEND_COOLDOWN_SECONDS = 60;

function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const action = String(data.action || '');

    if (action === 'sendOtp') return json_(sendOtp_(data));
    if (action === 'verifyOtp') return json_(verifyOtp_(data));
    if (action === 'sendMessage') return json_(sendMessage_(data));

    return json_({ success: false, message: 'Unsupported action.' });
  } catch (error) {
    Logger.log('Contact API error: ' + error);
    return json_({
      success: false,
      message: 'The email service could not complete the request. Check Apps Script authorization and deploy the latest version.'
    });
  }
}

function doGet() {
  return json_({
    success: true,
    service: 'Ishwor Gupta Portfolio Contact API',
    status: 'online'
  });
}

// Run this once from the Apps Script editor to authorize and test MailApp.
// It sends a test email to the portfolio owner's own address.
function testMailPermission() {
  MailApp.sendEmail(
    OWNER_EMAIL,
    'Portfolio contact backend test',
    'MailApp authorization is working. The contact backend can send email.'
  );
  return 'Test email sent to ' + OWNER_EMAIL;
}

function sendOtp_(data) {
  const email = normalizeEmail_(data.email);
  const name = cleanText_(data.name, 100);
  if (!isValidEmail_(email) || !name) {
    return { success: false, message: 'Enter a valid email address and your name.' };
  }

  const cache = CacheService.getScriptCache();
  const emailKey = digest_(email);
  const cooldownKey = 'cooldown:' + emailKey;
  if (cache.get(cooldownKey)) {
    return { success: false, message: 'Please wait one minute before requesting another code.' };
  }
  if (MailApp.getRemainingDailyQuota() < 1) {
    return { success: false, message: 'The email sending limit has been reached for today. Please try again tomorrow.' };
  }

  const otp = String(Math.floor(100000 + Math.random() * 900000));
  cache.put('otp:' + emailKey, digest_(otp), OTP_TTL_SECONDS);
  cache.put('attempts:' + emailKey, '0', OTP_TTL_SECONDS);
  cache.put(cooldownKey, '1', SEND_COOLDOWN_SECONDS);
  cache.remove('verified:' + emailKey);

  try {
    MailApp.sendEmail(
      email,
      'Your email verification code | Ishwor Gupta Portfolio',
      'Hello ' + name + ',\\n\\nYour 6-digit verification code is: ' + otp +
        '\\n\\nThis code expires in 10 minutes. Do not share it with anyone.\\n\\nIshwor Gupta'
    );
  } catch (error) {
    cache.remove('otp:' + emailKey);
    cache.remove('attempts:' + emailKey);
    cache.remove(cooldownKey);
    Logger.log('OTP email error: ' + error);
    return { success: false, message: 'Google could not send the verification email. Check MailApp authorization and your Gmail sending limit.' };
  }

  return { success: true, message: 'Verification code sent. Check your inbox and spam folder.' };
}

function verifyOtp_(data) {
  const email = normalizeEmail_(data.email);
  const otp = String(data.otp || '').trim();
  if (!isValidEmail_(email) || !/^\d{6}$/.test(otp)) {
    return { success: false, message: 'Enter the email address and 6-digit code.' };
  }

  const cache = CacheService.getScriptCache();
  const key = digest_(email);
  const storedHash = cache.get('otp:' + key);
  if (!storedHash) {
    return { success: false, message: 'The code expired or was not requested. Request a new code.' };
  }

  const attemptsKey = 'attempts:' + key;
  const attempts = Number(cache.get(attemptsKey) || '0');
  if (attempts >= MAX_OTP_ATTEMPTS) {
    cache.remove('otp:' + key);
    return { success: false, message: 'Too many incorrect attempts. Request a new code.' };
  }

  if (digest_(otp) !== storedHash) {
    cache.put(attemptsKey, String(attempts + 1), OTP_TTL_SECONDS);
    return { success: false, message: 'Incorrect code. Please try again.' };
  }

  cache.remove('otp:' + key);
  cache.remove(attemptsKey);
  const token = Utilities.getUuid() + Utilities.getUuid();
  cache.put('verified:' + key, digest_(token), VERIFY_TOKEN_TTL_SECONDS);
  return { success: true, verificationToken: token, message: 'Email verified successfully.' };
}

function sendMessage_(data) {
  const email = normalizeEmail_(data.email);
  const name = cleanText_(data.name, 100);
  const subject = cleanText_(data.subject, 120) || 'Portfolio contact';
  const message = cleanText_(data.message, 5000);
  const token = String(data.verificationToken || '');

  if (!isValidEmail_(email) || !name || !message || !token) {
    return { success: false, message: 'Complete all fields and verify your email first.' };
  }
  if (MailApp.getRemainingDailyQuota() < 2) {
    return { success: false, message: 'There is not enough email quota to deliver the message and its confirmation today.' };
  }

  const cache = CacheService.getScriptCache();
  const key = 'verified:' + digest_(email);
  const savedTokenHash = cache.get(key);
  if (!savedTokenHash || savedTokenHash !== digest_(token)) {
    return { success: false, message: 'Email verification is missing or expired. Verify your email again.' };
  }

  // Consume the verification token before sending to prevent replay.
  cache.remove(key);

  const safeSubject = '[Portfolio] ' + subject + ' | ' + name;
  const body = 'New verified contact form message\\n\\n' +
    'Name: ' + name + '\\n' +
    'Verified email: ' + email + '\\n' +
    'Subject: ' + subject + '\\n\\n' +
    'Message:\\n' + message;

  MailApp.sendEmail(OWNER_EMAIL, safeSubject, body, { replyTo: email, name: 'Ishwor Gupta Portfolio' });
  try {
    MailApp.sendEmail(
      email,
      'Your message was sent | Ishwor Gupta',
      'Hello ' + name + ',\\n\\nYour verified message has been delivered to Ishwor Gupta. A copy is included below.\\n\\n' +
        'Subject: ' + subject + '\\n\\n' + message + '\\n\\nThank you.'
    );
    return { success: true, message: 'Your message has been sent successfully. A confirmation email was also sent.' };
  } catch (error) {
    Logger.log('Visitor confirmation email error: ' + error);
    return { success: true, message: 'Your message was delivered, but the confirmation email could not be sent.' };
  }
}

function normalizeEmail_(value) {
  return String(value || '').trim().toLowerCase();
}

function isValidEmail_(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254;
}

function cleanText_(value, maxLength) {
  return String(value || '').replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLength);
}

function digest_(value) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, value, Utilities.Charset.UTF_8);
  return bytes.map(function (b) {
    const v = (b < 0 ? b + 256 : b).toString(16);
    return v.length === 1 ? '0' + v : v;
  }).join('');
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
