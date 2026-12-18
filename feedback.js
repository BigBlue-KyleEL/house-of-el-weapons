// The site's own notes box on each weapon page. The weapon and its owner come from the page;
// the note is sent straight to the Google Form (same as pressing Submit there), so it lands in the Sheet.
(function () {
  var box = document.getElementById("form"), c = window.HEL_FORM || {};
  var weapon = box.dataset.weapon, owner = box.dataset.owner || "";
  if (!c.FORM || !c.NOTE_ENTRY) {
    box.className = "soon";
    box.textContent = "The feedback form is coming soon. Until then, tell Kyle directly.";
    return;
  }
  box.className = "note";
  box.innerHTML =
    '<label class="sr" for="note">Your note about the ' + weapon + '</label>' +
    '<textarea id="note" rows="6" maxlength="4000" placeholder="Type your note here..."></textarea>' +
    '<div class="row"><span class="from">From <b></b></span>' +
    '<button type="button" class="send" disabled>Send</button></div>' +
    '<p class="msg" role="status" aria-live="polite"></p>';
  box.querySelector(".from b").textContent = owner || "a member";
  var ta = box.querySelector("textarea"), btn = box.querySelector(".send"), msg = box.querySelector(".msg");
  function ready() { btn.disabled = !ta.value.trim(); }
  ta.addEventListener("input", ready);

  btn.addEventListener("click", function () {
    var text = ta.value.trim();
    if (!text) return;
    btn.disabled = true; btn.textContent = "Sending..."; msg.textContent = ""; msg.className = "msg";
    var body = new URLSearchParams();
    body.append(c.WEAPON_ENTRY, weapon);
    if (c.NAME_ENTRY) body.append(c.NAME_ENTRY, owner);
    body.append(c.NOTE_ENTRY, text);
    // Google doesn't let other sites read its reply, so "sent" means the request went out without a network error.
    fetch(c.FORM.replace(/viewform$/, "formResponse"), { method: "POST", mode: "no-cors", body: body })
      .then(function () {
        box.classList.add("done");
        ta.value = ""; btn.textContent = "Send"; ready();
        msg.className = "msg ok";
        msg.textContent = "Sent! Thank you, Kyle will read it. You can send another note anytime.";
      })
      .catch(function () {
        btn.textContent = "Send"; ready();
        msg.className = "msg err";
        msg.textContent = "It didn't send. Check your internet and try again (your note is still in the box).";
      });
  });
})();
