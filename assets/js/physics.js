window.MadeByIslom = window.MadeByIslom || {};

(function (ns) {
  const gDefault = 9.81;

  function toRad(deg) {
    return (deg * Math.PI) / 180;
  }

  function computeProjectileRange(data) {
    const v0 = data.v0;
    const angleDeg = data.angleDeg;
    const g = data.g || gDefault;

    const angleRad = toRad(angleDeg);
    const vx = v0 * Math.cos(angleRad);
    const vy = v0 * Math.sin(angleRad);
    const time = (2 * vy) / g;
    const range = vx * time;
    const hMax = (vy * vy) / (2 * g);

    return {
      range: range,
      time: time,
      hMax: hMax,
      intermediate: {
        angleRad: angleRad,
        vx: vx,
        vy: vy,
        g: g
      }
    };
  }

  function showFormError(form, message) {
    var el = form.querySelector(".form-error");
    if (!el) {
      el = document.createElement("div");
      el.className = "form-error";
      form.prepend(el);
    }
    el.textContent = message;
  }

  function clearFormError(form) {
    var el = form.querySelector(".form-error");
    if (el) el.remove();
  }

  function renderProjectileExplanation(data) {
    var stepsContainer = document.getElementById("projectileSteps");
    if (!stepsContainer) return;
    stepsContainer.innerHTML = "";

    var steps = [
      "We convert the launch angle " +
        data.angleDeg.toFixed(1) +
        "° into radians: θ ≈ " +
        data.intermediate.angleRad.toFixed(3) +
        " rad.",
      "We split the initial speed into components: vₓ = v₀ cosθ ≈ " +
        data.intermediate.vx.toFixed(2) +
        " m/s, vᵧ = v₀ sinθ ≈ " +
        data.intermediate.vy.toFixed(2) +
        " m/s.",
      "We compute the total flight time using g = " +
        data.intermediate.g.toFixed(2) +
        " m/s²: T = 2 vᵧ / g ≈ " +
        data.time.toFixed(2) +
        " s.",
      "We multiply the horizontal velocity by the time to get the range: R = vₓ · T ≈ " +
        data.range.toFixed(2) +
        " m.",
      "We also compute the maximum height: hₘₐₓ = vᵧ² / (2g) ≈ " +
        data.hMax.toFixed(2) +
        " m."
    ];

    steps.forEach(function (text, index) {
      var li = document.createElement("li");
      li.textContent = (index + 1) + ". " + text;
      stepsContainer.appendChild(li);
    });
  }

  function initProjectileForm() {
    var form = document.getElementById("projectileForm");
    var exampleBtn = document.getElementById("projectileExample");
    var resultValue = document.getElementById("projectileResultValue");
    var timeEl = document.getElementById("projectileTime");
    var heightEl = document.getElementById("projectileHeight");
    var resultCard = document.getElementById("projectileResultCard");

    if (!form || !resultValue) return;

    if (exampleBtn) {
      exampleBtn.addEventListener("click", function () {
        form.v0.value = "20";
        form.angle.value = "45";
        form.g.value = "";
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var v0 = Number(form.v0.value);
      var angleDeg = Number(form.angle.value);
      var g = form.g.value ? Number(form.g.value) : gDefault;

      if (!v0 || !angleDeg || v0 <= 0) {
        showFormError(form, "Please enter a positive initial speed and angle.");
        return;
      }

      clearFormError(form);

      var result = computeProjectileRange({
        v0: v0,
        angleDeg: angleDeg,
        g: g
      });

      resultValue.textContent = result.range.toFixed(2) + " m";
      if (timeEl) timeEl.textContent = result.time.toFixed(2) + " s";
      if (heightEl) heightEl.textContent = result.hMax.toFixed(2) + " m";

      if (resultCard) {
        resultCard.classList.add("card-pulse");
        setTimeout(function () {
          resultCard.classList.remove("card-pulse");
        }, 600);
      }

      renderProjectileExplanation({
        angleDeg: angleDeg,
        time: result.time,
        range: result.range,
        hMax: result.hMax,
        intermediate: result.intermediate
      });
    });
  }

  ns.PhysicsLab = {
    init: function () {
      initProjectileForm();
    }
  };

  document.addEventListener("DOMContentLoaded", function () {
    if (document.body.contains(document.getElementById("projectileForm"))) {
      ns.PhysicsLab.init();
    }
  });
})(window.MadeByIslom);


