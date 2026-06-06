/* Lana the sheep — single reusable flat-vector mascot builder.
   window.LanaSheep(opts) -> SVG string. Keeps every state on-model. */
(function (root) {
  const C = {
    wool:'#FCF7EF', woolShade:'#EFE3CF', woolLine:'#E9DBC2',
    face:'#F2E4CB', faceShade:'#E7D4B2', ear:'#E4CEA6',
    ink:'#2E2A22', gold:'#F2B705', goldDeep:'#D99E04', goldTint:'#FBE7BD',
    sky:'#A9D6E5', skyDeep:'#3E8FAE', blush:'#F2A07A', nose:'#9C7B57'
  };

  // bumpy wool silhouette: dense ring of overlapping circles around a core
  function woolMass(cx, cy, R, bumps, br, fill){
    let s = `<circle cx="${cx}" cy="${cy}" r="${R*0.92}" fill="${fill}"/>`;
    for (let i=0;i<bumps;i++){
      const a = (i/bumps)*Math.PI*2 - Math.PI/2;
      const x = cx + Math.cos(a)*R, y = cy + Math.sin(a)*R;
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${br}" fill="${fill}"/>`;
    }
    return s;
  }
  // faint interior curl hints (texture without clutter)
  function woolCurls(){
    const p=[[230,250],[300,225],[370,250],[205,310],[395,310]];
    return p.map(([x,y])=>`<path d="M${x-12},${y} a12,11 0 1 1 22,4" fill="none" stroke="${C.woolLine}" stroke-width="5" stroke-linecap="round" opacity=".7"/>`).join('');
  }

  const EX=264, EXr=336, EY=330; // eye anchors

  function eyes(expr){
    if(expr==='sleep'){
      const arc=(x)=>`<path d="M${x-20},${EY} q20,20 40,0" fill="none" stroke="${C.ink}" stroke-width="8.5" stroke-linecap="round"/>`;
      return arc(EX-20)+arc(EXr-20);
    }
    if(expr==='happy'||expr==='celebrate'){
      const arc=(x)=>`<path d="M${x-20},${EY+5} q20,-24 40,0" fill="none" stroke="${C.ink}" stroke-width="10" stroke-linecap="round"/>`;
      return arc(EX-20)+arc(EXr-20);
    }
    const eye=(x)=>`
      <ellipse cx="${x}" cy="${EY}" rx="17.5" ry="20" fill="${C.ink}"/>
      <circle cx="${x-6}" cy="${EY-7}" r="6" fill="#fff"/>`;
    return eye(EX)+eye(EXr);
  }

  function mouth(expr){
    const my=387;
    if(expr==='celebrate')
      return `<path d="M281,${my} a19,16 0 0 0 38,0 z" fill="${C.ink}"/><path d="M286,${my+9} a13,9 0 0 0 28,0 z" fill="#E8748A"/>`;
    if(expr==='sleep')
      return `<path d="M291,${my} q9,8 18,0" fill="none" stroke="${C.ink}" stroke-width="6.5" stroke-linecap="round"/>`;
    return `<path d="M286,${my} q14,13 28,0" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>`;
  }

  function glasses(){
    const r=42,w=10;
    return `
      <g>
        <line x1="${EX+r-4}" y1="${EY-4}" x2="${EXr-r+4}" y2="${EY-4}" stroke="${C.ink}" stroke-width="${w}" stroke-linecap="round"/>
        <line x1="${EX-r}" y1="${EY-2}" x2="206" y2="${EY+2}" stroke="${C.ink}" stroke-width="${w-2}" stroke-linecap="round"/>
        <line x1="${EXr+r}" y1="${EY-2}" x2="394" y2="${EY+2}" stroke="${C.ink}" stroke-width="${w-2}" stroke-linecap="round"/>
        <circle cx="${EX}" cy="${EY}" r="${r}" fill="#FFFDF8" fill-opacity=".30" stroke="${C.ink}" stroke-width="${w}"/>
        <circle cx="${EXr}" cy="${EY}" r="${r}" fill="#FFFDF8" fill-opacity=".30" stroke="${C.ink}" stroke-width="${w}"/>
      </g>`;
  }

  // layered marigold (cempasúchil) hair-flower — soft rounded petals
  function marigold(x,y,s,rot){
    const ring=(n,off,ry,rx,col)=>Array.from({length:n},(_,i)=>
      `<ellipse cx="0" cy="-13" rx="${rx}" ry="${ry}" fill="${col}" transform="rotate(${i*360/n+off})"/>`).join('');
    return `<g transform="translate(${x},${y}) scale(${s}) rotate(${rot||0})">
      ${ring(8,0,11,8,C.goldDeep)}
      ${ring(8,22,9,7,C.gold)}
      <circle r="7" fill="${C.goldDeep}"/><circle r="3" fill="#B7830A"/></g>`;
  }

  function props(expr){
    if(expr==='thinking')
      return `<g fill="${C.gold}" font-family="Fredoka,sans-serif">
        <circle cx="455" cy="250" r="7"/><circle cx="478" cy="225" r="10"/>
        <circle cx="505" cy="195" r="14"/></g>`;
    if(expr==='sleep')
      return `<g fill="${C.skyDeep}" font-family="Fredoka,sans-serif" font-weight="600">
        <text x="430" y="200" font-size="34">z</text><text x="462" y="165" font-size="46">Z</text></g>`;
    if(expr==='celebrate')
      return `<g stroke="${C.gold}" stroke-width="8" stroke-linecap="round">
        <line x1="150" y1="160" x2="132" y2="132"/><line x1="455" y1="160" x2="476" y2="132"/>
        <line x1="112" y1="270" x2="84" y2="264"/><line x1="492" y1="270" x2="520" y2="264"/></g>
        <circle cx="120" cy="205" r="7" fill="${C.gold}"/><circle cx="488" cy="210" r="7" fill="${C.gold}"/>`;
    return '';
  }

  root.LanaSheep = function (opts){
    opts = opts || {};
    const expr = opts.expr || 'calm';
    const bg = opts.bg || 'none';
    const flower = opts.flower !== false;
    const size = opts.size || 600;

    let bgEl = '';
    if(bg==='gold') bgEl = `<circle cx="300" cy="300" r="300" fill="${C.gold}"/>`;
    else if(bg==='goldTint') bgEl = `<circle cx="300" cy="300" r="300" fill="${C.goldTint}"/>`;
    else if(bg && bg[0]==='#') bgEl = `<circle cx="300" cy="300" r="300" fill="${bg}"/>`;

    return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
  ${bgEl}
  <g filter="url(#soft)">
    <!-- wool -->
    ${woolMass(300,295,168,15,74,C.wool)}
    <!-- ears (peeking at the sides of the face) -->
    <ellipse cx="214" cy="330" rx="33" ry="23" fill="${C.ear}" transform="rotate(36 214 330)"/>
    <ellipse cx="386" cy="330" rx="33" ry="23" fill="${C.ear}" transform="rotate(-36 386 330)"/>
    <ellipse cx="214" cy="330" rx="16" ry="11" fill="${C.faceShade}" transform="rotate(36 214 330)"/>
    <ellipse cx="386" cy="330" rx="16" ry="11" fill="${C.faceShade}" transform="rotate(-36 386 330)"/>
    <!-- face -->
    <ellipse cx="300" cy="346" rx="90" ry="84" fill="${C.face}"/>
    <!-- fringe / bangs -->
    <g>${[-78,-30,30,78].map((dx,i)=>`<circle cx="${300+dx}" cy="${286-(i===1||i===2?6:0)}" r="40" fill="${C.wool}"/>`).join('')}</g>
  </g>
  ${flower ? marigold(388,212,1.75,16) : ''}
  <!-- cheeks -->
  <ellipse cx="248" cy="362" rx="17" ry="11" fill="${C.blush}" opacity=".34"/>
  <ellipse cx="352" cy="362" rx="17" ry="11" fill="${C.blush}" opacity=".34"/>
  ${glasses()}
  ${eyes(expr)}
  <!-- nose -->
  <ellipse cx="300" cy="370" rx="8.5" ry="6" fill="${C.nose}"/>
  ${mouth(expr)}
  ${props(expr)}
  <defs>
    <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#23291F" flood-opacity="0.13"/>
    </filter>
  </defs>
</svg>`;
  };
})(window);
