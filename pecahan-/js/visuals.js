(function (global) {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';

  function createSvgEl(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach(function (k) {
      el.setAttribute(k, String(attrs[k]));
    });
    return el;
  }

  function renderCircleFraction(num, den, opts) {
    opts = opts || {};
    var size = opts.size || 156;
    var fill = opts.fill || '#f97316';
    var empty = opts.empty || '#fff7ed';
    var stroke = opts.stroke || '#9a3412';
    var cx = size / 2;
    var cy = size / 2;
    var r = size / 2 - 8;

    var svg = createSvgEl('svg', {
      width: size,
      height: size,
      viewBox: '0 0 ' + size + ' ' + size,
      'aria-label': 'Diagram lingkaran pecahan ' + num + ' per ' + den
    });

    if (den <= 1) {
      var single = createSvgEl('circle', {
        cx: cx,
        cy: cy,
        r: r,
        fill: num >= 1 ? fill : empty,
        stroke: stroke,
        'stroke-width': 2.5
      });
      svg.appendChild(single);
      return svg;
    }

    for (var i = 0; i < den; i++) {
      var startAngle = (i * 2 * Math.PI) / den - Math.PI / 2;
      var endAngle = ((i + 1) * 2 * Math.PI) / den - Math.PI / 2;
      var x1 = cx + r * Math.cos(startAngle);
      var y1 = cy + r * Math.sin(startAngle);
      var x2 = cx + r * Math.cos(endAngle);
      var y2 = cy + r * Math.sin(endAngle);
      var largeArc = endAngle - startAngle > Math.PI ? 1 : 0;

      var d = [
        'M', cx, cy,
        'L', x1.toFixed(2), y1.toFixed(2),
        'A', r, r, 0, largeArc, 1, x2.toFixed(2), y2.toFixed(2),
        'Z'
      ].join(' ');

      var slice = createSvgEl('path', {
        d: d,
        fill: i < num ? fill : empty,
        stroke: stroke,
        'stroke-width': 2.2
      });
      svg.appendChild(slice);
    }

    return svg;
  }

  function renderBarFraction(num, den, opts) {
    opts = opts || {};
    var width = opts.width || 240;
    var height = opts.height || 66;
    var fill = opts.fill || '#3b82f6';
    var empty = opts.empty || '#eff6ff';
    var stroke = opts.stroke || '#1e40af';

    var svg = createSvgEl('svg', {
      width: width,
      height: height,
      viewBox: '0 0 ' + width + ' ' + height,
      'aria-label': 'Diagram batang pecahan ' + num + ' per ' + den
    });

    var pad = 4;
    var innerW = width - pad * 2;
    var innerH = height - pad * 2;
    var segW = innerW / Math.max(1, den);

    for (var i = 0; i < den; i++) {
      var rect = createSvgEl('rect', {
        x: (pad + i * segW).toFixed(2),
        y: pad,
        width: segW.toFixed(2),
        height: innerH,
        rx: den === 1 ? 8 : 0,
        fill: i < num ? fill : empty,
        stroke: stroke,
        'stroke-width': 2.2
      });
      svg.appendChild(rect);
    }

    return svg;
  }

  function renderInteractiveBuilder(den, shape, onChange) {
    var selected = [];
    for (var i = 0; i < den; i++) selected.push(false);

    var container = document.createElement('div');
    container.className = 'visual-card';

    var svg;
    var fill = shape === 'bar' ? '#3b82f6' : '#f97316';
    var empty = shape === 'bar' ? '#eff6ff' : '#fff7ed';
    var stroke = shape === 'bar' ? '#1e40af' : '#9a3412';

    function countSelected() {
      return selected.filter(Boolean).length;
    }

    if (shape === 'bar') {
      var w = 310;
      var h = 84;
      svg = createSvgEl('svg', {
        width: w,
        height: h,
        viewBox: '0 0 ' + w + ' ' + h,
        class: 'interactive-svg'
      });
      var pad = 5;
      var segW = (w - pad * 2) / den;
      for (var i = 0; i < den; i++) {
        (function (idx) {
          var rect = createSvgEl('rect', {
            x: (pad + idx * segW).toFixed(2),
            y: pad,
            width: segW.toFixed(2),
            height: h - pad * 2,
            fill: empty,
            stroke: stroke,
            'stroke-width': 2.5,
            class: 'slice-clickable'
          });
          rect.addEventListener('click', function () {
            selected[idx] = !selected[idx];
            rect.setAttribute('fill', selected[idx] ? fill : empty);
            if (global.SoundFX) global.SoundFX.click();
            onChange(countSelected());
          });
          svg.appendChild(rect);
        })(i);
      }
    } else {
      var size = 196;
      var cx = size / 2;
      var cy = size / 2;
      var r = size / 2 - 8;
      svg = createSvgEl('svg', {
        width: size,
        height: size,
        viewBox: '0 0 ' + size + ' ' + size,
        class: 'interactive-svg'
      });
      for (var j = 0; j < den; j++) {
        (function (idx) {
          var startAngle = (idx * 2 * Math.PI) / den - Math.PI / 2;
          var endAngle = ((idx + 1) * 2 * Math.PI) / den - Math.PI / 2;
          var x1 = cx + r * Math.cos(startAngle);
          var y1 = cy + r * Math.sin(startAngle);
          var x2 = cx + r * Math.cos(endAngle);
          var y2 = cy + r * Math.sin(endAngle);
          var largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
          var d = [
            'M', cx, cy,
            'L', x1.toFixed(2), y1.toFixed(2),
            'A', r, r, 0, largeArc, 1, x2.toFixed(2), y2.toFixed(2),
            'Z'
          ].join(' ');
          var slice = createSvgEl('path', {
            d: d,
            fill: empty,
            stroke: stroke,
            'stroke-width': 2.5,
            class: 'slice-clickable'
          });
          slice.addEventListener('click', function () {
            selected[idx] = !selected[idx];
            slice.setAttribute('fill', selected[idx] ? fill : empty);
            if (global.SoundFX) global.SoundFX.click();
            onChange(countSelected());
          });
          svg.appendChild(slice);
        })(j);
      }
    }

    var hint = document.createElement('div');
    hint.className = 'visual-caption';
    hint.textContent = 'Klik potongan gambar untuk mewarnainya!';

    container.appendChild(svg);
    container.appendChild(hint);
    return container;
  }

  function fracHtml(num, den, whole) {
    var f = '<span class="frac"><span class="num">' + num + '</span><span class="den">' + den + '</span></span>';
    if (whole && whole > 0) {
      return '<span class="mixed-frac"><span>' + whole + '</span>' + f + '</span>';
    }
    return f;
  }

  global.FractionVisuals = {
    renderCircleFraction: renderCircleFraction,
    renderBarFraction: renderBarFraction,
    renderInteractiveBuilder: renderInteractiveBuilder,
    fracHtml: fracHtml
  };
})(window);
