// The answered feedback under each weapon's notes box.
// To post an answer: add { said, answer } to that weapon's list below, then push. A weapon with no entries shows nothing.
//  said:   the member's own words, unchanged
//  answer: the reply, written as Subordinate A (indented, gray, italic; the "- A" is added by itself).
//          His voice: short, dry, casual, warm underneath. See Entities/Subordinate A in the vault.
(function () {
  var TITLE = "Notes from A";
  var THREADS = {
    "Sunset Bubbler": [
      {
        said: "Bubble Stream: When holding the weapon, small bubbles continuously come out and travel toward the Big Bubble. However, once the Big Bubble reaches a certain size, the small bubbles suddenly stop coming out, even though the Big Bubble is still charging and hasn’t turned gold yet. I’m not sure if this is intentional or a bug.",
        answer: "Not a bug. I checked. Twice. When you hold, the small bubbles come out first. Keep holding and the staff starts growing the Big Bubble instead, so the small ones stop. Once it’s big enough, let go, and off it floats. Then tap at it. Don’t hold. Just tap. Every small bubble that hits it feeds it, until it turns gold."
      },
      {
        said: "Gold Bubble Functionality: The Gold Bubble seems to be working as intended. It releases smaller bubbles that can damage enemies and heal allies. I think this is a great feature!",
        answer: "...hm. Hehehe. Thankieee. Don’t tell anyone I said that."
      },
      {
        said: "Gold Bubble Targeting: Although the smaller bubbles can damage enemies and heal allies, I don’t seem to have control over where they travel or where they explode. It would be great if players could aim or direct the bubbles toward specific targets or areas. This would give the weapon more strategic and offensive control.",
        answer: "Great idea. I wrote it down. In ink. This one is left to teamwork on purpose, though. The bubbles rain down around wherever the Gold Bubble is, and your friends can pop it by hitting it. So wait until it’s floating over a big crowd of enemies, shout, and have someone hit it. You get about six seconds. After that, it pops on its own. Impatient thing."
      },
      {
        said: "Animal/Villager Transportation: There’s a feature that allows you to trap an animal or villager inside a bubble, making it follow you. However, the bubble seems to have a limited duration and eventually pops on its own. It would be much more useful if players could manually release or pop the bubble whenever they want. This would allow us to decide exactly where to drop the animal or villager, especially when transporting them from one location to another. Ideally, the bubble should remain intact until the player chooses to release it.",
        answer: "Fair point. Nobody wants to drop a villager halfway home. It’s being changed. In an upcoming update, the bubble stays until you pop it, and you pop it by shooting it again. They’ll also stop hiding behind your back. They’ll circle around you instead, bobbing up and down. I’ve seen the plans. The cow looks very dignified."
      }
    ]
  };

  var form = document.getElementById("form");
  var list = form && THREADS[form.dataset.weapon];
  if (!list || !list.length) return;
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  var box = el("section", "thread");
  box.appendChild(el("h3", "", TITLE));
  list.forEach(function (t) {
    var item = el("article", "talk");
    var said = el("p", "said");
    said.appendChild(el("span", "sr", (form.dataset.owner || "Member") + " said: "));
    said.appendChild(document.createTextNode(t.said));
    item.appendChild(said);
    var answer = el("p", "answer");
    answer.appendChild(el("span", "sr", "A answered: "));
    answer.appendChild(document.createTextNode(t.answer));
    answer.appendChild(el("span", "sign", "- A"));
    item.appendChild(answer);
    box.appendChild(item);
  });
  form.after(box);
})();
