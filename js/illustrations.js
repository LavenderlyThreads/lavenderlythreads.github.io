/* Bespoke editorial SVG lookbook illustrations for each one-of-one piece. */
(function () {
  function bow(x, y, s, fill) {
    return (
      '<g transform="translate(' + x + " " + y + ") scale(" + s + ')">' +
      '<path d="M0 8 C-10 0 -18 2 -16 10 C-14 16 -6 14 0 10 C6 14 14 16 16 10 C18 2 10 0 0 8 Z" fill="' + fill + '"/>' +
      '<circle cx="0" cy="9" r="2.4" fill="' + fill + '"/>' +
      '<path d="M-2 11 C-6 18 -8 22 -5 24" fill="none" stroke="' + fill + '" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="M2 11 C6 18 8 22 5 24" fill="none" stroke="' + fill + '" stroke-width="1.6" stroke-linecap="round"/>' +
      "</g>"
    );
  }

  function sprig(x, y, s, fill) {
    return (
      '<g transform="translate(' + x + " " + y + ") scale(" + s + ')" fill="' + fill + '" opacity="0.9">' +
      '<path d="M0 28 C2 18 4 10 10 2" fill="none" stroke="' + fill + '" stroke-width="1.4"/>' +
      '<ellipse cx="4" cy="20" rx="3.2" ry="1.6" transform="rotate(-30 4 20)"/>' +
      '<ellipse cx="7" cy="14" rx="3.2" ry="1.6" transform="rotate(-20 7 14)"/>' +
      '<ellipse cx="9" cy="8" rx="2.8" ry="1.4" transform="rotate(-10 9 8)"/>' +
      '<ellipse cx="2" cy="16" rx="3" ry="1.5" transform="rotate(40 2 16)"/>' +
      '<ellipse cx="5" cy="10" rx="2.8" ry="1.4" transform="rotate(35 5 10)"/>' +
      "</g>"
    );
  }

  function hanger() {
    return (
      '<g fill="none" stroke="#e4d8cc" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M200 42 C200 28 216 28 216 40"/>' +
      '<path d="M200 44 L122 96 L278 96"/>' +
      '<path d="M122 96 Q200 108 278 96"/>' +
      "</g>"
    );
  }

  function scene(p, garment) {
    var pal = p.palette;
    return (
      '<svg class="look-svg" viewBox="0 0 400 480" role="img" aria-label="Lookbook illustration of ' +
      p.name.replace(/"/g, "") +
      '">' +
      "<defs>" +
      '<linearGradient id="g-' + p.id + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + pal.bg + '"/>' +
      '<stop offset="1" stop-color="#161018"/>' +
      "</linearGradient>" +
      '<radialGradient id="spot-' + p.id + '" cx="50%" cy="38%" r="55%">' +
      '<stop offset="0" stop-color="#ffffff" stop-opacity="0.14"/>' +
      '<stop offset="1" stop-color="#ffffff" stop-opacity="0"/>' +
      "</radialGradient>" +
      "</defs>" +
      '<rect width="400" height="480" fill="url(#g-' + p.id + ')"/>' +
      '<rect width="400" height="480" fill="url(#spot-' + p.id + ')"/>' +
      '<rect x="28" y="28" width="344" height="400" fill="none" stroke="' + pal.line + '" stroke-opacity="0.18"/>' +
      '<ellipse cx="200" cy="424" rx="118" ry="14" fill="#000" opacity="0.28"/>' +
      hanger() +
      garment +
      bow(322, 36, 0.9, pal.accent) +
      sprig(36, 392, 1.2, pal.accent) +
      '<text x="200" y="458" text-anchor="middle" fill="' + pal.line + '" opacity="0.6" font-family="Georgia, serif" font-size="12" font-style="italic">one of one lookbook</text>' +
      "</svg>"
    );
  }

  function fold(d, color, w) {
    return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + (w || 2) + '" opacity="0.35" stroke-linecap="round"/>';
  }

  var garments = {
    slipGown: function (p) {
      var c = p.palette.cloth, c2 = p.palette.cloth2, a = p.palette.accent;
      return (
        '<path d="M172 98 C178 86 188 86 192 98" fill="none" stroke="' + a + '" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M228 98 C222 86 212 86 208 98" fill="none" stroke="' + a + '" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M168 104 C176 128 224 128 232 104 L246 156 L262 392 C228 418 172 418 138 392 L154 156 Z" fill="' + c + '"/>' +
        '<path d="M168 104 C180 122 220 122 232 104 C220 136 180 136 168 104 Z" fill="' + c2 + '"/>' +
        fold("M176 160 C168 240 170 330 160 392", a, 8) +
        fold("M224 162 C234 250 228 340 240 392", c2, 10) +
        '<path d="M146 372 C176 396 224 396 254 372" fill="none" stroke="' + a + '" stroke-width="2.4" opacity="0.8"/>' +
        '<path d="M150 378 C178 400 222 400 250 378" fill="none" stroke="' + a + '" stroke-width="1.2" opacity="0.5"/>'
      );
    },
    babydoll: function (p) {
      var c = p.palette.cloth, c2 = p.palette.cloth2, a = p.palette.accent;
      var sequins = "";
      for (var row = 0; row < 6; row++) {
        for (var col = 0; col < 7; col++) {
          var x = 158 + col * 14 + (row % 2) * 6;
          var y = 148 + row * 16;
          sequins += '<circle cx="' + x + '" cy="' + y + '" r="3.4" fill="' + a + '" opacity="0.9"/>';
          sequins += '<circle cx="' + (x - 1) + '" cy="' + (y - 1) + '" r="1.1" fill="#fff" opacity="0.7"/>';
        }
      }
      return (
        '<path d="M148 112 L118 156 L142 172 L162 132 Z" fill="' + c2 + '"/>' +
        '<path d="M252 112 L282 156 L258 172 L238 132 Z" fill="' + c2 + '"/>' +
        '<path d="M152 108 C174 90 226 90 248 108 L274 248 C236 286 164 286 126 248 Z" fill="' + c + '"/>' +
        '<path d="M170 110 C188 132 212 132 230 110" fill="none" stroke="' + c2 + '" stroke-width="5"/>' +
        sequins +
        '<path d="M138 236 C176 264 224 264 262 236" fill="none" stroke="' + c2 + '" stroke-width="5"/>'
      );
    },
    pajamaSet: function (p) {
      var c = p.palette.cloth, c2 = p.palette.cloth2, a = p.palette.accent;
      function spots(list) {
        return list.map(function (s) {
          return '<ellipse cx="' + s[0] + '" cy="' + s[1] + '" rx="' + s[2] + '" ry="' + s[3] + '" fill="' + c2 + '" transform="rotate(' + s[4] + " " + s[0] + " " + s[1] + ')"/>';
        }).join("");
      }
      return (
        '<path d="M146 102 L120 132 L144 148 L160 120 L158 196 L242 196 L240 120 L256 148 L280 132 L254 102 C228 86 172 86 146 102 Z" fill="' + c + '"/>' +
        spots([[168,128,8,5,-20],[198,140,7,5,15],[226,124,8,5,-10],[176,164,9,6,25],[214,170,7,5,-18],[240,156,6,4,12]]) +
        '<path d="M176 104 C188 118 212 118 224 104" fill="none" stroke="' + a + '" stroke-width="3"/>' +
        '<path d="M164 206 L148 400 L198 400 L200 258 L202 400 L252 400 L236 206 Z" fill="' + c + '"/>' +
        spots([[172,240,8,5,20],[214,250,9,6,-16],[180,300,8,5,-8],[226,318,7,5,22],[168,350,8,5,10],[214,366,9,6,-24]]) +
        '<rect x="164" y="198" width="72" height="12" rx="4" fill="' + a + '"/>' +
        '<path d="M200 210 L200 250" stroke="' + c2 + '" stroke-width="2"/>'
      );
    },
    corset: function (p) {
      var c = p.palette.cloth, c2 = p.palette.cloth2, a = p.palette.accent;
      return (
        '<path d="M148 122 C168 94 232 94 252 122 L262 176 L248 258 C220 280 180 280 152 258 L138 176 Z" fill="' + c + '"/>' +
        '<path d="M156 146 C186 178 168 220 154 250" fill="none" stroke="' + c2 + '" stroke-width="11" opacity="0.55"/>' +
        '<path d="M198 118 C214 168 186 214 206 262" fill="none" stroke="' + a + '" stroke-width="9" opacity="0.38"/>' +
        '<path d="M238 142 C216 180 236 220 248 252" fill="none" stroke="' + c2 + '" stroke-width="11" opacity="0.55"/>' +
        '<path d="M176 112 L172 256 M200 104 L200 266 M224 112 L228 256" stroke="' + a + '" stroke-width="1.6" opacity="0.55"/>' +
        '<path d="M166 116 C188 138 212 138 234 116" fill="none" stroke="' + a + '" stroke-width="3.2"/>' +
        '<path d="M186 258 L200 278 L214 258" fill="' + c2 + '"/>' +
        '<path d="M148 168 L138 176 M252 168 L262 176" stroke="' + a + '" stroke-width="2"/>'
      );
    },
    trackJacket: function (p) {
      var c = p.palette.cloth, c2 = p.palette.cloth2, a = p.palette.accent;
      return (
        '<path d="M144 110 L104 156 L132 176 L156 138 L148 312 L252 312 L244 138 L268 176 L296 156 L256 110 C228 88 172 88 144 110 Z" fill="' + c + '"/>' +
        '<path d="M200 112 L200 312" stroke="' + a + '" stroke-width="4.5"/>' +
        '<rect x="194" y="150" width="12" height="18" rx="2" fill="' + c2 + '"/>' +
        '<path d="M166 122 L166 304" stroke="' + a + '" stroke-width="7"/>' +
        '<path d="M234 122 L234 304" stroke="' + a + '" stroke-width="7"/>' +
        '<path d="M174 100 C190 122 210 122 226 100 L220 128 L180 128 Z" fill="' + c2 + '"/>' +
        '<polygon points="216,176 222,190 236,190 225,198 229,212 216,204 203,212 207,198 196,190 210,190" fill="' + a + '"/>' +
        '<rect x="148" y="300" width="104" height="16" rx="4" fill="' + c2 + '"/>' +
        fold("M160 180 C156 230 158 270 154 300", c2, 6)
      );
    },
    camisole: function (p) {
      var c = p.palette.cloth, c2 = p.palette.cloth2, a = p.palette.accent;
      var lace = "";
      for (var i = 0; i < 9; i++) {
        lace += '<circle cx="' + (158 + i * 10.5) + '" cy="136" r="5" fill="none" stroke="' + a + '" stroke-width="1.6"/>';
        lace += '<circle cx="' + (156 + i * 11) + '" cy="292" r="5.5" fill="none" stroke="' + a + '" stroke-width="1.6"/>';
      }
      return (
        '<path d="M170 96 L168 132 M230 96 L232 132" stroke="' + c2 + '" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M158 132 C178 154 222 154 242 132 L256 304 C220 324 180 324 144 304 Z" fill="' + c + '"/>' +
        lace +
        fold("M176 170 C186 220 184 260 176 300", c2, 3) +
        fold("M224 170 C216 220 218 260 226 300", c2, 3)
      );
    },
    maxi: function (p) {
      var c = p.palette.cloth, c2 = p.palette.cloth2, a = p.palette.accent;
      var flowers = "";
      var f = [[168,190],[214,206],[186,246],[236,268],[158,286],[204,316],[176,356],[226,378],[194,404],[150,340]];
      for (var i = 0; i < f.length; i++) {
        flowers += '<circle cx="' + f[i][0] + '" cy="' + f[i][1] + '" r="8" fill="' + a + '" opacity="0.85"/>';
        flowers += '<circle cx="' + f[i][0] + '" cy="' + f[i][1] + '" r="2.6" fill="' + c2 + '"/>';
        flowers += '<ellipse cx="' + (f[i][0] + 10) + '" cy="' + (f[i][1] + 8) + '" rx="6" ry="3" fill="' + c2 + '" opacity="0.7"/>';
      }
      return (
        '<path d="M148 116 C170 94 230 94 252 116 L262 154 L250 172 L258 404 C214 430 186 430 142 404 L150 172 L138 154 Z" fill="' + c + '"/>' +
        '<path d="M148 116 L118 176 L146 186 L164 142 Z" fill="' + c + '"/>' +
        '<path d="M252 116 L282 176 L254 186 L236 142 Z" fill="' + c + '"/>' +
        '<path d="M166 116 L166 154 L234 154 L234 116" fill="none" stroke="' + c2 + '" stroke-width="3.4"/>' +
        flowers +
        fold("M176 180 C168 260 172 340 164 400", a, 3)
      );
    },
    trackset: function (p) {
      var c = p.palette.cloth, c2 = p.palette.cloth2, a = p.palette.accent;
      return (
        '<path d="M148 90 L116 126 L140 142 L160 114 L154 214 L246 214 L240 114 L260 142 L284 126 L252 90 C226 74 174 74 148 90 Z" fill="' + c + '"/>' +
        '<path d="M200 90 L200 214" stroke="' + a + '" stroke-width="3.6"/>' +
        '<path d="M166 100 L166 206 M234 100 L234 206" stroke="' + a + '" stroke-width="6"/>' +
        '<path d="M176 86 C190 104 210 104 224 86" fill="' + c2 + '"/>' +
        '<path d="M160 226 L146 408 L196 408 L200 276 L204 408 L254 408 L240 226 Z" fill="' + c2 + '"/>' +
        '<path d="M166 234 L156 400 M234 234 L244 400" stroke="' + a + '" stroke-width="6"/>' +
        '<rect x="160" y="218" width="80" height="12" rx="4" fill="' + a + '"/>'
      );
    },
    meshDress: function (p) {
      var c = p.palette.cloth, c2 = p.palette.cloth2, a = p.palette.accent;
      var mesh = "";
      for (var y = 138; y < 340; y += 11) {
        mesh += '<path d="M146 ' + y + " L258 " + (y + 9) + '" stroke="' + a + '" stroke-width="0.8" opacity="0.4"/>';
        mesh += '<path d="M258 ' + y + " L146 " + (y + 9) + '" stroke="' + a + '" stroke-width="0.8" opacity="0.4"/>';
      }
      return (
        '<path d="M170 100 C182 120 218 120 230 100 L246 152 L260 338 C222 360 178 360 140 338 L154 152 Z" fill="' + c2 + '"/>' +
        '<path d="M164 104 C178 124 222 124 236 104 L254 158 L270 350 C222 376 178 376 130 350 L146 158 Z" fill="' + c + '" opacity="0.7"/>' +
        mesh +
        '<path d="M170 98 L168 130 M230 98 L232 130" stroke="' + a + '" stroke-width="2.6"/>' +
        '<path d="M142 330 C178 352 222 352 258 330" fill="none" stroke="' + a + '" stroke-width="2" opacity="0.6"/>'
      );
    },
    jeans: function (p) {
      var c = p.palette.cloth, c2 = p.palette.cloth2, a = p.palette.accent;
      return (
        '<path d="M154 118 L144 408 L198 408 L200 236 L202 408 L256 408 L246 118 Z" fill="' + c + '"/>' +
        '<path d="M154 118 L246 118 L242 172 L158 172 Z" fill="' + c2 + '"/>' +
        '<path d="M200 126 L200 170" stroke="' + a + '" stroke-width="2.2"/>' +
        '<circle cx="200" cy="138" r="3.4" fill="' + a + '"/>' +
        '<rect x="168" y="148" width="18" height="14" rx="2" fill="none" stroke="' + a + '" stroke-width="1.4"/>' +
        '<rect x="214" y="148" width="18" height="14" rx="2" fill="none" stroke="' + a + '" stroke-width="1.4"/>' +
        fold("M168 180 C178 240 174 310 166 370", a, 1.6) +
        fold("M232 180 C222 240 226 310 234 370", a, 1.6) +
        '<path d="M158 172 C176 194 190 178 200 172 C210 178 224 194 242 172" fill="none" stroke="' + a + '" stroke-width="1.8"/>' +
        '<path d="M148 392 L198 392 M202 392 L252 392" stroke="' + a + '" stroke-width="2" opacity="0.4"/>'
      );
    },
    babyTee: function (p) {
      var c = p.palette.cloth, c2 = p.palette.cloth2, a = p.palette.accent;
      return (
        '<path d="M152 120 L110 154 L136 174 L162 142 L156 258 L244 258 L238 142 L264 174 L290 154 L248 120 C222 98 178 98 152 120 Z" fill="' + c + '"/>' +
        '<path d="M176 120 C190 140 210 140 224 120" fill="none" stroke="' + c2 + '" stroke-width="5"/>' +
        '<path d="M200 172 C184 156 170 172 182 186 C168 196 186 212 200 198 C214 212 232 196 218 186 C230 172 216 156 200 172 Z" fill="' + a + '"/>' +
        '<circle cx="190" cy="178" r="2" fill="#fff"/>' +
        '<circle cx="210" cy="178" r="2" fill="#fff"/>' +
        '<circle cx="200" cy="188" r="2" fill="#fff"/>' +
        '<circle cx="184" cy="190" r="1.5" fill="#ffffff" opacity="0.7"/>' +
        '<circle cx="216" cy="190" r="1.5" fill="#ffffff" opacity="0.7"/>' +
        fold("M168 160 C164 200 166 230 162 250", c2, 4)
      );
    },
    fringeVest: function (p) {
      var c = p.palette.cloth, c2 = p.palette.cloth2, a = p.palette.accent;
      var fringe = "";
      for (var i = 0; i < 13; i++) {
        var x = 150 + i * 8.4;
        fringe += '<path d="M' + x + " 272 Q" + (x - 3) + " 300 " + (x + 1) + ' 328" fill="none" stroke="' + c2 + '" stroke-width="3.2" stroke-linecap="round"/>';
      }
      return (
        '<path d="M148 114 L132 272 L268 272 L252 114 L222 132 L200 106 L178 132 Z" fill="' + c + '"/>' +
        '<path d="M178 132 L200 176 L222 132" fill="none" stroke="' + a + '" stroke-width="2.6"/>' +
        '<path d="M164 156 L164 256 M236 156 L236 256" stroke="' + c2 + '" stroke-width="1.6" opacity="0.55"/>' +
        '<circle cx="200" cy="200" r="3" fill="' + a + '"/>' +
        fringe
      );
    },
    robe: function (p) {
      var c = p.palette.cloth, c2 = p.palette.cloth2, a = p.palette.accent;
      return (
        '<path d="M148 110 L110 162 L138 180 L160 142 L146 408 L254 408 L240 142 L262 180 L290 162 L252 110 C220 84 180 84 148 110 Z" fill="' + c + '"/>' +
        '<path d="M174 108 C188 156 212 156 226 108 L218 150 L182 150 Z" fill="' + c2 + '"/>' +
        '<path d="M200 150 L200 408" stroke="' + c2 + '" stroke-width="3.2"/>' +
        '<path d="M164 236 L236 236" stroke="' + a + '" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M216 236 L232 278" stroke="' + a + '" stroke-width="6" stroke-linecap="round"/>' +
        '<rect x="156" y="258" width="30" height="40" rx="5" fill="' + c2 + '" opacity="0.5"/>' +
        '<rect x="214" y="258" width="30" height="40" rx="5" fill="' + c2 + '" opacity="0.5"/>' +
        fold("M168 180 C160 260 164 340 158 400", c2, 5)
      );
    },
    cargoMini: function (p) {
      var c = p.palette.cloth, c2 = p.palette.cloth2, a = p.palette.accent;
      return (
        '<path d="M148 148 L132 318 L268 318 L252 148 Z" fill="' + c + '"/>' +
        '<path d="M148 148 L252 148 L248 180 L152 180 Z" fill="' + c2 + '"/>' +
        '<rect x="152" y="204" width="40" height="46" rx="3" fill="' + c2 + '"/>' +
        '<rect x="208" y="204" width="40" height="46" rx="3" fill="' + c2 + '"/>' +
        '<path d="M152 204 L192 204 L188 216 L156 216 Z" fill="' + a + '"/>' +
        '<path d="M208 204 L248 204 L244 216 L212 216 Z" fill="' + a + '"/>' +
        '<circle cx="172" cy="228" r="2.2" fill="' + a + '"/>' +
        '<circle cx="228" cy="228" r="2.2" fill="' + a + '"/>' +
        '<path d="M200 156 L200 180" stroke="' + a + '" stroke-width="2.2"/>' +
        '<path d="M140 300 L260 300" stroke="' + c2 + '" stroke-width="3" opacity="0.5"/>'
      );
    },
    blazer: function (p) {
      var c = p.palette.cloth, c2 = p.palette.cloth2, a = p.palette.accent;
      return (
        '<path d="M128 122 L98 176 L132 190 L150 152 L144 352 L256 352 L250 152 L268 190 L302 176 L272 122 L232 106 L200 156 L168 106 Z" fill="' + c + '"/>' +
        '<path d="M168 106 L200 176 L232 106 L220 150 L180 150 Z" fill="' + c2 + '"/>' +
        '<path d="M200 176 L200 352" stroke="' + a + '" stroke-width="2.2"/>' +
        '<circle cx="200" cy="214" r="3.4" fill="' + a + '"/>' +
        '<circle cx="200" cy="242" r="3.4" fill="' + a + '"/>' +
        '<path d="M128 122 L150 156 M272 122 L250 156" stroke="' + c2 + '" stroke-width="10" stroke-linecap="round"/>' +
        '<rect x="160" y="268" width="28" height="8" rx="2" fill="' + c2 + '"/>' +
        '<rect x="212" y="268" width="28" height="8" rx="2" fill="' + c2 + '"/>'
      );
    },
    floralSlip: function (p) {
      var c = p.palette.cloth, c2 = p.palette.cloth2, a = p.palette.accent;
      var buds = "";
      var b = [[176,168],[216,188],[188,220],[228,248],[168,272],[210,300],[182,338],[222,362],[196,390]];
      for (var i = 0; i < b.length; i++) {
        buds += '<circle cx="' + b[i][0] + '" cy="' + b[i][1] + '" r="5.5" fill="' + c2 + '"/>';
        buds += '<circle cx="' + (b[i][0] + 7) + '" cy="' + (b[i][1] + 5) + '" r="3.2" fill="' + a + '"/>';
        buds += '<ellipse cx="' + (b[i][0] - 6) + '" cy="' + (b[i][1] + 6) + '" rx="4" ry="2" fill="#8aaa78" opacity="0.7"/>';
      }
      return (
        '<path d="M172 98 C178 86 188 86 192 100" fill="none" stroke="' + a + '" stroke-width="3"/>' +
        '<path d="M228 98 C222 86 212 86 208 100" fill="none" stroke="' + a + '" stroke-width="3"/>' +
        '<path d="M168 104 C180 126 220 126 232 104 L244 154 L258 384 C222 406 178 406 142 384 L156 154 Z" fill="' + c + '"/>' +
        buds +
        fold("M176 160 C170 250 174 330 166 380", c2, 3)
      );
    }
  };

  window.LT_illustrate = function (product) {
    var draw = garments[product.illustration] || garments.slipGown;
    return scene(product, draw(product));
  };

  function careIcon(kind) {
    var common = 'fill="none" stroke="#5a4638" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"';
    if (kind === "wash") {
      return '<svg viewBox="0 0 28 28" aria-hidden="true"><path ' + common + ' d="M5 10h18l-1.4 12H6.4L5 10z"/><path ' + common + ' d="M8 10c1.4-3 3.2-4.5 6-4.5S18.6 7 20 10"/><path ' + common + ' d="M9 16c1.2 1.4 2.6 1.4 3.8 0s2.6-1.4 3.8 0 2.6 1.4 3.8 0"/></svg>';
    }
    if (kind === "no-bleach") {
      return '<svg viewBox="0 0 28 28" aria-hidden="true"><path ' + common + ' d="M14 5l8 16H6L14 5z"/><path ' + common + ' d="M8 8l12 12M20 8L8 20"/></svg>';
    }
    if (kind === "iron") {
      return '<svg viewBox="0 0 28 28" aria-hidden="true"><path ' + common + ' d="M6 18h16l-2-7H10L6 18z"/><path ' + common + ' d="M10 11V8h7"/><circle cx="18.5" cy="14.5" r="0.8" fill="#5a4638"/></svg>';
    }
    if (kind === "dry") {
      return '<svg viewBox="0 0 28 28" aria-hidden="true"><circle ' + common + ' cx="14" cy="14" r="8"/><path ' + common + ' d="M14 8v12"/></svg>';
    }
    return '<svg viewBox="0 0 28 28" aria-hidden="true"><rect ' + common + ' x="6" y="7" width="16" height="14" rx="1.5"/><path ' + common + ' d="M10 12h8M10 16h5"/></svg>';
  }

  function silhouettePath(kind) {
    if (kind === "dress") {
      return '<path d="M78 28 C86 18 114 18 122 28 L130 52 L124 64 L132 168 C110 180 90 180 68 168 L76 64 L70 52 Z" fill="#efe4d4" stroke="#6b5344" stroke-width="1.6"/>' +
        '<path d="M86 30 C90 22 96 22 98 30 M114 30 C110 22 104 22 102 30" fill="none" stroke="#6b5344" stroke-width="1.5"/>';
    }
    if (kind === "bottom") {
      return '<path d="M72 36 H128 L124 78 L132 176 H104 L100 96 L96 176 H68 L76 78 Z" fill="#efe4d4" stroke="#6b5344" stroke-width="1.6"/>' +
        '<path d="M72 36 H128 V54 H72 Z" fill="#e4d4c0" stroke="#6b5344" stroke-width="1.4"/>';
    }
    if (kind === "set") {
      return '<path d="M70 26 L52 48 L66 58 L78 42 L74 92 H126 L122 42 L134 58 L148 48 L130 26 C116 16 84 16 70 26 Z" fill="#efe4d4" stroke="#6b5344" stroke-width="1.6"/>' +
        '<path d="M78 102 H122 L128 176 H106 L100 124 L94 176 H72 Z" fill="#efe4d4" stroke="#6b5344" stroke-width="1.6"/>';
    }
    return '<path d="M70 34 L46 58 L62 70 L78 50 L74 118 H126 L122 50 L138 70 L154 58 L130 34 C116 22 84 22 70 34 Z" fill="#efe4d4" stroke="#6b5344" stroke-width="1.6"/>' +
      '<path d="M86 36 C94 48 106 48 114 36" fill="none" stroke="#6b5344" stroke-width="1.5"/>';
  }

  window.LT_measureDiagram = function (product) {
    var kind = product.silhouette || "top";
    var m = product.measurements || {};
    var pit = m.pit && m.pit !== "n/a" ? m.pit : "";
    var waist = m.waist || "";
    var length = m.length || "";
    var pitY = kind === "bottom" ? 70 : kind === "set" ? 58 : 62;
    var waistY = kind === "dress" ? 92 : kind === "bottom" ? 54 : kind === "set" ? 108 : 96;
    var lenTop = kind === "bottom" ? 36 : 28;
    var lenBot = kind === "set" ? 176 : kind === "dress" ? 172 : kind === "bottom" ? 176 : 118;
    return (
      '<svg class="measure-svg" viewBox="0 0 220 200" role="img" aria-label="Flat measurement diagram for ' +
      String(product.name || "this piece").replace(/"/g, "") +
      '">' +
      '<rect width="220" height="200" fill="#f7f0e6"/>' +
      '<g transform="translate(10 4)">' +
      silhouettePath(kind) +
      (pit
        ? '<path d="M62 ' + pitY + " H138\" stroke=\"#6b4a7c\" stroke-width=\"1.2\"/>" +
          '<path d="M62 ' + (pitY - 4) + " V" + (pitY + 4) + " M138 " + (pitY - 4) + " V" + (pitY + 4) + '" stroke="#6b4a7c" stroke-width="1.2"/>' +
          '<text x="100" y="' + (pitY - 7) + '" text-anchor="middle" fill="#4a2d5c" font-size="9" font-family="IBM Plex Mono, monospace">pit ' + pit + "</text>"
        : "") +
      (waist
        ? '<path d="M70 ' + waistY + " H130\" stroke=\"#8a4d62\" stroke-width=\"1.2\"/>" +
          '<path d="M70 ' + (waistY - 4) + " V" + (waistY + 4) + " M130 " + (waistY - 4) + " V" + (waistY + 4) + '" stroke="#8a4d62" stroke-width="1.2"/>' +
          '<text x="100" y="' + (waistY + 14) + '" text-anchor="middle" fill="#6b3048" font-size="9" font-family="IBM Plex Mono, monospace">waist ' + waist + "</text>"
        : "") +
      (length
        ? '<path d="M150 ' + lenTop + " V" + lenBot + '" stroke="#3d5a40" stroke-width="1.2"/>' +
          '<path d="M146 ' + lenTop + " H154 M146 " + lenBot + " H154\" stroke=\"#3d5a40\" stroke-width=\"1.2\"/>" +
          '<text x="156" y="' + Math.round((lenTop + lenBot) / 2) + '" fill="#3d5a40" font-size="9" font-family="IBM Plex Mono, monospace">len</text>' +
          '<text x="156" y="' + (Math.round((lenTop + lenBot) / 2) + 12) + '" fill="#3d5a40" font-size="8" font-family="IBM Plex Mono, monospace">' + length + "</text>"
        : "") +
      "</g></svg>"
    );
  };

  window.LT_careTag = function (product) {
    return (
      '<div class="care-tag">' +
      '<p class="care-brand">Lavenderly Threads</p>' +
      '<p class="care-meta">' + product.eraLabel + " · Size " + product.size + "</p>" +
      '<div class="care-symbols" aria-hidden="true">' +
      careIcon("wash") + careIcon("no-bleach") + careIcon("iron") + careIcon("dry") +
      "</div>" +
      '<p class="care-fabric">' + product.fabric + "</p>" +
      '<p class="care-grade">Grade ' + product.conditionGrade + " · " + product.condition + "</p>" +
      '<p class="care-flat">Measured flat, Oklahoma City rack</p>' +
      "</div>"
    );
  };

  window.LT_eraStamp = function (era) {
    if (era === "70s") {
      return '<span class="era-stamp stamp-daisy" aria-hidden="true"><svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="4" fill="#c4783a"/><g fill="#e8c56a"><ellipse cx="16" cy="7" rx="3.2" ry="5"/><ellipse cx="16" cy="25" rx="3.2" ry="5"/><ellipse cx="7" cy="16" rx="5" ry="3.2"/><ellipse cx="25" cy="16" rx="5" ry="3.2"/><ellipse cx="9.5" cy="9.5" rx="3" ry="4.4" transform="rotate(-45 9.5 9.5)"/><ellipse cx="22.5" cy="9.5" rx="3" ry="4.4" transform="rotate(45 22.5 9.5)"/><ellipse cx="9.5" cy="22.5" rx="3" ry="4.4" transform="rotate(45 9.5 22.5)"/><ellipse cx="22.5" cy="22.5" rx="3" ry="4.4" transform="rotate(-45 22.5 22.5)"/></g></svg></span>';
    }
    if (era === "80s") {
      return '<span class="era-stamp stamp-price" aria-hidden="true">$ thrift</span>';
    }
    if (era === "90s") {
      return '<span class="era-stamp stamp-heart" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M16 27s-9-5.6-9-12.2A5.2 5.2 0 0 1 16 10a5.2 5.2 0 0 1 9 4.8C25 21.4 16 27 16 27z" fill="#8e96a3" stroke="#4d5560" stroke-width="1.2"/><path d="M12 13.5c.6-1.4 2-2 3.2-1.4" fill="none" stroke="#f4f6f8" stroke-width="1.2" stroke-linecap="round"/></svg></span>';
    }
    if (era === "y2k") {
      return '<span class="era-stamp stamp-butterfly" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M16 16c-3-6-10-7-11-2 3 1 6 1 8 3-3 1-6 3-5 6 4 0 7-3 8-7 1 4 4 7 8 7 1-3-2-5-5-6 2-2 5-2 8-3-1-5-8-4-11 2z" fill="#d8c4f0" stroke="#8a6aaa" stroke-width="1"/><circle cx="12" cy="13" r="1.1" fill="#fff"/><circle cx="20" cy="13" r="1.1" fill="#fff"/><circle cx="16" cy="17" r="1.1" fill="#f4e8a8"/></svg></span>';
    }
    return '<span class="era-stamp stamp-sprig" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M10 26 C12 18 16 12 24 6" fill="none" stroke="#6b4a7c" stroke-width="1.4"/><ellipse cx="14" cy="20" rx="3.4" ry="1.6" fill="#8a6a9a" transform="rotate(-30 14 20)"/><ellipse cx="17" cy="15" rx="3.2" ry="1.5" fill="#8a6a9a" transform="rotate(-18 17 15)"/><ellipse cx="20" cy="10" rx="2.8" ry="1.3" fill="#8a6a9a"/><ellipse cx="12" cy="16" rx="3" ry="1.4" fill="#8a6a9a" transform="rotate(40 12 16)"/></svg></span>';
  };

  window.LT_logoSvg = function (opts) {
    opts = opts || {};
    var size = opts.size || 72;
    return (
      '<svg class="brand-mark" width="' + size + '" height="' + size + '" viewBox="0 0 120 120" role="img" aria-label="Lavenderly Threads emblem">' +
      '<circle cx="60" cy="62" r="52" fill="#e6d7ef"/>' +
      '<circle cx="60" cy="62" r="52" fill="none" stroke="#c4aed4" stroke-width="1.6"/>' +
      '<g transform="translate(60 16)">' +
      '<path d="M0 9 C-13 -1 -24 2 -21 13 C-18 22 -8 18 0 12 C8 18 18 22 21 13 C24 2 13 -1 0 9 Z" fill="#6b4a7c"/>' +
      '<circle cx="0" cy="10.5" r="3.2" fill="#5a3c6a"/>' +
      '<path d="M-2.2 13 C-8 24 -11 30 -6.5 33.5" fill="none" stroke="#6b4a7c" stroke-width="2.1" stroke-linecap="round"/>' +
      '<path d="M2.2 13 C8 24 11 30 6.5 33.5" fill="none" stroke="#6b4a7c" stroke-width="2.1" stroke-linecap="round"/>' +
      "</g>" +
      '<text x="60" y="66" text-anchor="middle" fill="#5a3d68" font-family="Georgia, \'Times New Roman\', serif" font-style="italic" font-size="12.5">LAVENDERLY</text>' +
      '<text x="60" y="81" text-anchor="middle" fill="#5a3d68" font-family="Georgia, \'Times New Roman\', serif" font-style="italic" font-size="12.5">THREADS</text>' +
      '<g transform="translate(80 88)" fill="#8a6a9a">' +
      '<path d="M0 22 C2 12 6 6 13 0" fill="none" stroke="#8a6a9a" stroke-width="1.4"/>' +
      '<ellipse cx="4" cy="16" rx="3.6" ry="1.7" transform="rotate(-28 4 16)"/>' +
      '<ellipse cx="8" cy="10" rx="3.3" ry="1.5" transform="rotate(-16 8 10)"/>' +
      '<ellipse cx="2" cy="12" rx="3.1" ry="1.5" transform="rotate(38 2 12)"/>' +
      '<ellipse cx="6" cy="6" rx="2.9" ry="1.3" transform="rotate(30 6 6)"/>' +
      "</g>" +
      "</svg>"
    );
  };
})();
