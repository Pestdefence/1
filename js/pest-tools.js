(function () {
  'use strict';

  var whatsappNumber = '919024362605';
  var rates = {
    // Indicative per-sq-ft bands in INR; confirm these business assumptions before publishing.
    preconstruction: { min: 5, max: 9, minimum: 3500 },
    postconstruction: { min: 8, max: 14, minimum: 4500 },
    commercial: { min: 4, max: 8, minimum: 5000 }
  };
  var estimatePriceMultiplier = 0.75;
  var categoryFactor = {
    residential: 1,
    warehouse: 0.9,
    factory: 1.15,
    construction: 0.85
  };
  function formatMoney(value) {
    return '₹' + (Math.round(value / 100) * 100).toLocaleString('en-IN');
  }

  function wireEstimator(root) {
    var form = root.querySelector('[data-estimator-form]');
    if (!form) return;
    var range = form.querySelector('[data-area-range]');
    var number = form.querySelector('[data-area-number]');
    var output = root.querySelector('[data-estimate-output]');
    var link = root.querySelector('[data-estimate-whatsapp]');

    function calculate() {
      var area = Math.max(100, Math.min(50000, Number(number.value) || 100));
      number.value = String(area);
      range.value = String(Math.max(Number(range.min), Math.min(Number(range.max), area)));
      var category = form.querySelector('[name="category"]:checked').value;
      var service = form.querySelector('[name="service"]:checked').value;
      var band = rates[service];
      var factor = categoryFactor[category];
      var low = Math.max(band.minimum, area * band.min * factor) * estimatePriceMultiplier;
      var high = Math.max(band.minimum * 1.45, area * band.max * factor) * estimatePriceMultiplier;
      var tiers = {
        preconstruction: 'Construction-stage soil protection; confirm certificate-specific validity and terms.',
        postconstruction: 'Existing-building termite cover; confirm treatment zones and certificate-specific validity.',
        commercial: 'Commercial AMC; visit frequency, scope and duration belong in the signed agreement.'
      };
      var serviceName = form.querySelector('[name="service"]:checked').dataset.label;
      var categoryName = form.querySelector('[name="category"]:checked').dataset.label;
      output.innerHTML = '';
      var heading = document.createElement('h3');
      heading.textContent = 'Indicative range: ' + formatMoney(low) + ' – ' + formatMoney(high);
      var detail = document.createElement('p');
      detail.textContent = 'Based on ' + area.toLocaleString('en-IN') + ' sq. ft. · ' + categoryName + ' · ' + serviceName + '. Includes a 25% estimate reduction. Approximate only; site inspection, access and treatment scope can change the quote.';
      var tier = document.createElement('p');
      tier.textContent = 'Suggested warranty tier: ' + tiers[service];
      output.append(heading, detail, tier);
      var message = [
        'Pest Defence estimate enquiry',
        'Property: ' + categoryName,
        'Approx. area: ' + area.toLocaleString('en-IN') + ' sq. ft.',
        'Service: ' + serviceName,
        'Indicative range: ' + formatMoney(low) + ' – ' + formatMoney(high)
      ].join('\n');
      link.href = 'https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent(message);
      link.setAttribute('aria-label', 'Send Estimate on WhatsApp');
    }

    range.addEventListener('input', function () { number.value = range.value; calculate(); });
    number.addEventListener('input', function () {
      if (number.value && Number(number.value) >= 100) calculate();
    });
    number.addEventListener('change', calculate);
    form.addEventListener('change', calculate);
    calculate();
  }

  function wireDiagnostic(root) {
    var form = root.querySelector('[data-diagnostic-form]');
    if (!form) return;
    var result = root.querySelector('[data-diagnostic-result]');
    var pestLinks = {
      termite: ['/serving-areas/anti-termite-treatment.html', 'Anti-termite treatment'],
      cockroach: ['/serving-areas/cockroach-control-services.html', 'Cockroach control'],
      fly: ['/serving-areas/fly-control-management.html', 'Fly control management'],
      rodent: ['/serving-areas/rodent-and-warehouse-pest-management.html', 'Rodent and warehouse pest management']
    };

    function update() {
      var property = form.querySelector('[name="diag-property"]:checked');
      var sign = form.querySelector('[name="diag-sign"]:checked');
      var scale = form.querySelector('[name="diag-scale"]:checked');
      if (!property || !sign || !scale) {
        result.textContent = 'Select one answer in each of the three steps to see a tailored next step.';
        return;
      }
      var pest = sign.value;
      var urgency = scale.value === 'widespread' ? 'High — arrange an inspection promptly.' :
        scale.value === 'recurring' ? 'Moderate — book an inspection soon and monitor the area.' :
        'Early signs — document the location and arrange an inspection if signs persist.';
      var advice = {
        termite: 'Do: photograph the signs and note damp areas. Don’t: scrape away all mud tubes before the inspection or assume spot treatment solved the source.',
        cockroach: 'Do: remove food residue, fix leaks and keep bait areas accessible. Don’t: spray over gel bait or mix products without label guidance.',
        fly: 'Do: locate exposed waste or standing organic matter and keep doors screened. Don’t: rely on a UV unit to replace source control.',
        rodent: 'Do: secure food, record droppings and seal gaps where practical. Don’t: handle rodents or bait stations without suitable protection.'
      };
      result.replaceChildren();
      var heading = document.createElement('h3');
      heading.textContent = 'Likely concern: ' + pest.charAt(0).toUpperCase() + pest.slice(1);
      var urgencyText = document.createElement('p');
      urgencyText.textContent = 'Urgency: ' + urgency;
      var propertyText = document.createElement('p');
      propertyText.textContent = 'Property: ' + property.dataset.label + '.';
      var adviceText = document.createElement('p');
      adviceText.textContent = advice[pest];
      var link = document.createElement('a');
      link.className = 'btn dk';
      link.href = pestLinks[pest][0];
      link.textContent = 'Explore ' + pestLinks[pest][1];
      result.append(heading, urgencyText, propertyText, adviceText, link);
    }

    Array.prototype.forEach.call(form.querySelectorAll('input'), function (input) {
      input.addEventListener('change', update);
      input.addEventListener('input', update);
    });
  }

  function wireAudit(root) {
    var checks = root.querySelectorAll('[data-audit-check]');
    var score = root.querySelector('[data-audit-score]');
    var output = root.querySelector('[data-audit-recommendations]');
    var link = root.querySelector('[data-audit-whatsapp]');
    if (!checks.length || !score || !output || !link) return;
    var recommendations = [
      'Keep pallets clear of walls and allow inspection access.',
      'Check loading-bay air curtains or door seals and document maintenance.',
      'Keep drain traps clean, covered and free of standing organic residue.',
      'Map tamper-resistant bait stations and record service checks.',
      'Review UV fly-catcher placement and replace boards on schedule.',
      'Keep current MSDS or safety data sheets and audit/service logbooks accessible.'
    ];
    function update() {
      var passed = Array.prototype.filter.call(checks, function (check) { return check.checked; }).length;
      var value = Math.round(passed / checks.length * 100);
      score.textContent = value + ' / 100';
      output.replaceChildren();
      recommendations.forEach(function (item, index) {
        if (!checks[index].checked) {
          var li = document.createElement('li');
          li.textContent = item;
          output.appendChild(li);
        }
      });
      if (!output.children.length) {
        var good = document.createElement('li');
        good.textContent = 'All six checklist controls are marked in place. Maintain records and review after operational changes.';
        output.appendChild(good);
      }
      link.href = 'https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent(
        'Please arrange a commercial site audit.\nAudit readiness score: ' + value + '/100.'
      );
    }
    Array.prototype.forEach.call(checks, function (check) { check.addEventListener('change', update); });
    update();
  }

  document.querySelectorAll('[data-pest-tools]').forEach(function (root) {
    wireEstimator(root);
    wireDiagnostic(root);
    wireAudit(root);
  });
})();
