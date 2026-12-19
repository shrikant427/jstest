// Contact form: saves the message to Firestore. The owner reads it in warranty/admin.htm > Messages.
(function () {
  var clientUrl = document.currentScript.src.replace(/contact-form-submit\.js.*$/, 'firebase-client.js');
  var byId = function (id) { return document.getElementById(id); };

  // Allow only phone characters
  byId('contact-no').addEventListener('input', function () {
    this.value = this.value.replace(/[^0-9-,+]/g, '');
  });

  window.submitForm = async function () {
    var button = byId('submit-button'), out = byId('form-message');
    var val = function (id) { return byId(id).value.trim(); };
    var data = {
      name: val('your-name'), email: val('your-email'), phone: val('contact-no'),
      subject: val('purpose-of-contact'), message: val('message')
    };
    out.removeAttribute('aria-hidden');
    out.setAttribute('role', 'status');
    if (!data.name || !data.email || !data.phone || !data.subject || !data.message) {
      out.innerText = 'Please fill in all the fields.'; return;
    }
    if (!/^\S+@\S+\.\S+$/.test(data.email)) {
      out.innerText = 'Please enter a valid email address.'; return;
    }
    if (data.name.length > 100 || data.email.length > 200 || data.phone.length > 40 ||
        data.subject.length > 200 || data.message.length > 3000) {
      out.innerText = 'Your message is too long. Please shorten it.'; return;
    }

    button.disabled = true;
    button.textContent = 'Processing...';
    try {
      window.rkPublicDb = window.rkPublicDb || import(clientUrl).then(function (m) { return m.openPublicDb(); });
      var c = await window.rkPublicDb;
      data.createdAt = c.fs.serverTimestamp();
      await c.fs.addDoc(c.fs.collection(c.db, 'messages'), data);
      out.innerText = 'Message sent successfully!';
      ['your-name', 'your-email', 'contact-no', 'purpose-of-contact', 'message'].forEach(function (id) { byId(id).value = ''; });
    } catch (e) {
      window.rkPublicDb = null;
      console.error(e);
      out.innerText = 'Failed to send message. Please try again, or contact us on WhatsApp: +91 99994 58880.';
    }
    button.textContent = 'SEND MESSAGE';
    button.disabled = false;
  };
})();
