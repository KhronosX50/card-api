const puppeteer = require('puppeteer-core');
const chromium = require('@sparticuz/chromium');

// Affinity colors
const AFFINITY_STYLES = {
  Fire: { primary: '#ff6a00', secondary: '#ff2200', accent: '#ffaa00', emblem: '🔥' },
  Water: { primary: '#4488ff', secondary: '#44ccff', accent: '#88ddff', emblem: '💧' },
  Earth: { primary: '#44aa44', secondary: '#88cc44', accent: '#aaff66', emblem: '🪨' },
  Wind: { primary: '#88ccff', secondary: '#ccffcc', accent: '#ffffff', emblem: '🌪️' },
  Light: { primary: '#ffdd88', secondary: '#ffffcc', accent: '#fff8e0', emblem: '✨' },
  Dark: { primary: '#8844cc', secondary: '#cc44ff', accent: '#dd88ff', emblem: '🌑' }
};

// Player Card Template (embedded as string)
const PLAYER_CARD_TEMPLATE = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Player Card — Agōn Máchēs</title>
<link href="https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@700;900&family=Cinzel:wght@400;600;700&family=Crimson+Pro:ital,wght@0,300;0,400;0,600;1,300&display=swap" rel="stylesheet">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { background: #080808; display: flex; align-items: center; justify-content: center; min-height: 100vh; font-family: 'Cinzel', serif; }
  .card { width: 360px; height: 580px; position: relative; border-radius: 18px; overflow: hidden; transition: transform 0.4s ease, box-shadow 0.4s ease; }
  .card:hover { transform: scale(1.02) translateY(-4px); box-shadow: 0 30px 60px rgba(255, 80, 0, 0.3); }
  .card::before { content: ''; position: absolute; inset: -2px; border-radius: 20px; background: linear-gradient(135deg, {{primaryColor}}, {{secondaryColor}}, {{accentColor}}, {{secondaryColor}}, {{primaryColor}}); background-size: 400% 400%; animation: borderAnim 4s ease infinite; z-index: 0; }
  @keyframes borderAnim { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
  .card-inner { position: absolute; inset: 2px; border-radius: 16px; background: #0a0401; overflow: hidden; z-index: 1; }
  .card-bg { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 0%, rgba(255,80,0,0.25) 0%, transparent 60%), radial-gradient(ellipse at 100% 100%, rgba(180,20,0,0.15) 0%, transparent 50%), radial-gradient(ellipse at 0% 60%, rgba(255,50,0,0.1) 0%, transparent 40%), linear-gradient(180deg, #120400 0%, #080200 50%, #030000 100%); }
  .card-pattern { position: absolute; inset: 0; opacity: 0.04; background-image: linear-gradient(30deg, #ff4400 1px, transparent 1px), linear-gradient(150deg, #ff4400 1px, transparent 1px); background-size: 30px 30px; }
  .card-header { position: relative; z-index: 10; padding: 18px 20px 0; display: flex; align-items: flex-start; justify-content: space-between; }
  .game-title { font-family: 'Cinzel Decorative', serif; font-size: 7px; letter-spacing: 3px; color: rgba(255,100,40,0.5); text-transform: uppercase; }
  .rank-badge { display: flex; flex-direction: column; align-items: center; background: linear-gradient(135deg, rgba(255,80,0,0.2), rgba(180,20,0,0.3)); border: 1px solid rgba(255,80,0,0.4); border-radius: 8px; padding: 4px 10px; gap: 1px; }
  .rank-label { font-size: 6px; letter-spacing: 2px; color: rgba(255,120,50,0.6); text-transform: uppercase; }
  .rank-value { font-family: 'Cinzel Decorative', serif; font-size: 9px; color: #ff9944; text-shadow: 0 0 8px rgba(255,100,0,0.8); letter-spacing: 1px; }
  .avatar-zone { position: relative; z-index: 10; display: flex; flex-direction: column; align-items: center; margin-top: 14px; }
  .avatar-ring-outer { width: 100px; height: 100px; border-radius: 50%; background: conic-gradient({{primaryColor}}, {{secondaryColor}}, {{accentColor}}, {{primaryColor}}); animation: spinRing 6s linear infinite; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 25px rgba(255,80,0,0.5); }
  @keyframes spinRing { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  .avatar-ring-inner { width: 92px; height: 92px; border-radius: 50%; background: #0a0401; display: flex; align-items: center; justify-content: center; }
  .avatar-core { width: 80px; height: 80px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, rgba(255,120,40,0.3), rgba(180,30,0,0.5), #0d0200); border: 1px solid rgba(255,80,0,0.3); display: flex; align-items: center; justify-content: center; font-size: 36px; position: relative; overflow: hidden; }
  .avatar-core::after { content: ''; position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle at 30% 25%, rgba(255,255,255,0.08), transparent 60%); }
  .player-identity { text-align: center; margin-top: 12px; padding: 0 20px; }
  .player-username { font-family: 'Cinzel Decorative', serif; font-size: 17px; font-weight: 900; color: #fff; text-shadow: 0 0 20px rgba(255,80,0,0.9), 0 0 40px rgba(255,40,0,0.4); letter-spacing: 1px; }
  .player-affinity { font-family: 'Crimson Pro', serif; font-style: italic; font-size: 12px; color: rgba(255,150,70,0.8); letter-spacing: 3px; margin-top: 3px; }
  .level-line { display: flex; align-items: center; justify-content: center; gap: 8px; margin-top: 6px; }
  .level-dash { width: 30px; height: 1px; background: linear-gradient(90deg, transparent, rgba(255,80,0,0.5)); }
  .level-dash.right { background: linear-gradient(90deg, rgba(255,80,0,0.5), transparent); }
  .level-text { font-size: 9px; letter-spacing: 3px; color: rgba(255,120,50,0.7); text-transform: uppercase; }
  .main-divider { position: relative; z-index: 10; margin: 14px 20px; height: 1px; background: linear-gradient(90deg, transparent, rgba(255,80,0,0.7), rgba(255,180,0,0.5), rgba(255,80,0,0.7), transparent); }
  .main-divider::before { content: '✦'; position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); font-size: 10px; color: rgba(255,120,50,0.8); background: #0a0401; padding: 0 6px; }
  .stats-grid { position: relative; z-index: 10; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; padding: 0 18px; }
  .stat-block { background: rgba(255,40,0,0.06); border: 1px solid rgba(255,60,0,0.15); border-radius: 10px; padding: 8px 12px; display: flex; align-items: center; gap: 10px; transition: background 0.2s, border-color 0.2s; }
  .stat-block:hover { background: rgba(255,60,0,0.12); border-color: rgba(255,80,0,0.3); }
  .stat-icon-box { width: 30px; height: 30px; border-radius: 8px; background: rgba(255,60,0,0.15); display: flex; align-items: center; justify-content: center; font-size: 14px; flex-shrink: 0; }
  .stat-info { flex: 1; }
  .stat-name { font-size: 7px; letter-spacing: 2px; color: rgba(255,110,50,0.6); text-transform: uppercase; display: block; }
  .stat-val { font-family: 'Cinzel', serif; font-size: 15px; font-weight: 700; color: #fff; text-shadow: 0 0 8px rgba(255,80,0,0.6); line-height: 1.2; }
  .stat-sub { font-family: 'Crimson Pro', serif; font-size: 9px; color: rgba(255,130,60,0.5); }
  .hp-bar-wrap { position: relative; z-index: 10; padding: 10px 18px 0; }
  .hp-bar-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px; }
  .hp-bar-label { font-size: 7px; letter-spacing: 2px; color: rgba(255,110,50,0.6); text-transform: uppercase; }
  .hp-bar-value { font-family: 'Cinzel', serif; font-size: 10px; color: rgba(255,160,80,0.9); }
  .hp-bar-track { height: 6px; background: rgba(255,40,0,0.1); border-radius: 3px; overflow: hidden; border: 1px solid rgba(255,60,0,0.2); }
  .hp-bar-fill { height: 100%; width: {{hpPercent}}%; background: linear-gradient(90deg, #cc1100, #ff4400, #ff8800); border-radius: 3px; box-shadow: 0 0 8px rgba(255,80,0,0.6); animation: hpPulse 3s ease-in-out infinite; }
  @keyframes hpPulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.85; } }
  .economy-row { position: relative; z-index: 10; display: flex; gap: 8px; padding: 10px 18px 0; }
  .economy-block { flex: 1; background: rgba(255,40,0,0.05); border: 1px solid rgba(255,60,0,0.12); border-radius: 10px; padding: 8px 10px; display: flex; align-items: center; gap: 8px; }
  .eco-icon { font-size: 16px; }
  .eco-info { flex: 1; }
  .eco-label { font-size: 7px; letter-spacing: 2px; color: rgba(255,110,50,0.55); text-transform: uppercase; display: block; }
  .eco-val { font-family: 'Cinzel', serif; font-size: 14px; font-weight: 700; color: #ffcc66; text-shadow: 0 0 6px rgba(255,180,0,0.5); }
  .guild-strip { position: relative; z-index: 10; margin: 10px 18px 0; background: rgba(255,40,0,0.07); border: 1px solid rgba(255,60,0,0.15); border-radius: 10px; padding: 8px 14px; display: flex; align-items: center; justify-content: space-between; }
  .guild-left { display: flex; align-items: center; gap: 8px; }
  .guild-icon { font-size: 16px; }
  .guild-info { flex: 1; }
  .guild-label { font-size: 7px; letter-spacing: 2px; color: rgba(255,110,50,0.55); text-transform: uppercase; display: block; }
  .guild-name { font-family: 'Cinzel', serif; font-size: 12px; font-weight: 600; color: rgba(255,200,130,0.9); }
  .guild-role-badge { font-size: 7px; letter-spacing: 1.5px; color: rgba(255,80,30,0.7); background: rgba(255,40,0,0.15); border: 1px solid rgba(255,60,0,0.2); border-radius: 6px; padding: 3px 8px; text-transform: uppercase; }
  .card-footer { position: absolute; bottom: 0; left: 0; right: 0; height: 30px; background: linear-gradient(90deg, rgba(80,5,0,0.95), rgba(40,2,0,0.98), rgba(80,5,0,0.95)); border-top: 1px solid rgba(255,60,0,0.25); display: flex; align-items: center; justify-content: space-between; padding: 0 16px; z-index: 20; }
  .footer-id { font-family: 'Crimson Pro', serif; font-size: 8px; color: rgba(255,100,40,0.4); letter-spacing: 1px; }
  .footer-season { font-size: 7px; letter-spacing: 2px; color: rgba(255,100,40,0.4); text-transform: uppercase; }
  .scanlines { position: absolute; inset: 0; background: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.025) 2px, rgba(0,0,0,0.025) 4px); pointer-events: none; z-index: 15; }
  .corner { position: absolute; width: 14px; height: 14px; z-index: 20; }
  .corner-tl { top: 8px; left: 8px; border-top: 1px solid rgba(255,80,0,0.45); border-left: 1px solid rgba(255,80,0,0.45); }
  .corner-tr { top: 8px; right: 8px; border-top: 1px solid rgba(255,80,0,0.45); border-right: 1px solid rgba(255,80,0,0.45); }
  .corner-bl { bottom: 34px; left: 8px; border-bottom: 1px solid rgba(255,80,0,0.25); border-left: 1px solid rgba(255,80,0,0.25); }
  .corner-br { bottom: 34px; right: 8px; border-bottom: 1px solid rgba(255,80,0,0.25); border-right: 1px solid rgba(255,80,0,0.25); }
</style>
</head>
<body>
<div class="card">
  <div class="card-inner">
    <div class="card-bg"></div>
    <div class="card-pattern"></div>
    <div class="corner corner-tl"></div>
    <div class="corner corner-tr"></div>
    <div class="corner corner-bl"></div>
    <div class="corner corner-br"></div>
    <div class="card-header">
      <span class="game-title">Agōn Máchēs</span>
      <div class="rank-badge">
        <span class="rank-label">Rank</span>
        <span class="rank-value">{{rank}}</span>
      </div>
    </div>
    <div class="avatar-zone">
      <div class="avatar-ring-outer">
        <div class="avatar-ring-inner">
          <div class="avatar-core">{{emblemIcon}}</div>
        </div>
      </div>
      <div class="player-identity">
        <div class="player-username">{{username}}</div>
        <div class="player-affinity">{{affinity}} Affinity</div>
        <div class="level-line">
          <div class="level-dash"></div>
          <span class="level-text">Level {{level}}</span>
          <div class="level-dash right"></div>
        </div>
      </div>
    </div>
    <div class="main-divider"></div>
    <div class="stats-grid">
      <div class="stat-block">
        <div class="stat-icon-box">❤️</div>
        <div class="stat-info">
          <span class="stat-name">Max HP</span>
          <span class="stat-val">{{maxHp}}</span>
        </div>
      </div>
      <div class="stat-block">
        <div class="stat-icon-box">💧</div>
        <div class="stat-info">
          <span class="stat-name">Max Mana</span>
          <span class="stat-val">{{maxMana}}</span>
          <span class="stat-sub">+{{manaRegen}} regen</span>
        </div>
      </div>
      <div class="stat-block">
        <div class="stat-icon-box">⚡</div>
        <div class="stat-info">
          <span class="stat-name">Speed</span>
          <span class="stat-val">{{speed}}</span>
        </div>
      </div>
      <div class="stat-block">
        <div class="stat-icon-box">🛡️</div>
        <div class="stat-info">
          <span class="stat-name">Defense</span>
          <span class="stat-val">{{defense}}</span>
        </div>
      </div>
    </div>
    <div class="hp-bar-wrap">
      <div class="hp-bar-header">
        <span class="hp-bar-label">Current HP</span>
        <span class="hp-bar-value">{{currentHp}} / {{maxHp}}</span>
      </div>
      <div class="hp-bar-track">
        <div class="hp-bar-fill"></div>
      </div>
    </div>
    <div class="economy-row">
      <div class="economy-block">
        <span class="eco-icon">💎</span>
        <div class="eco-info">
          <span class="eco-label">Gems</span>
          <span class="eco-val">{{gems}}</span>
        </div>
      </div>
      <div class="economy-block">
        <span class="eco-icon">🔷</span>
        <div class="eco-info">
          <span class="eco-label">Shards</span>
          <span class="eco-val">{{manaFragments}}</span>
        </div>
      </div>
      <div class="economy-block">
        <span class="eco-icon">⭐</span>
        <div class="eco-info">
          <span class="eco-label">EXP</span>
          <span class="eco-val">{{exp}}</span>
        </div>
      </div>
    </div>
    <div class="guild-strip">
      <div class="guild-left">
        <span class="guild-icon">⚔️</span>
        <div class="guild-info">
          <span class="guild-label">Guild</span>
          <span class="guild-name">{{guildName}}</span>
        </div>
      </div>
      <span class="guild-role-badge">{{guildRole}}</span>
    </div>
    <div class="card-footer">
      <span class="footer-id">{{playerId}}</span>
      <span class="footer-season">{{season}}</span>
    </div>
    <div class="scanlines"></div>
  </div>
</div>
</body>
</html>`;

function replacePlaceholders(html, data) {
  let result = html;
  for (const [key, value] of Object.entries(data)) {
    const regex = new RegExp(`{{${key}}}`, 'g');
    result = result.replace(regex, value !== undefined && value !== null ? String(value) : '');
  }
  return result;
}

function formatNumber(num) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
  return num.toString();
}

async function generatePlayerCard(data) {
  const affinityStyle = AFFINITY_STYLES[data.affinity] || AFFINITY_STYLES.Fire;
  const hpPercent = (data.currentHp / data.maxHp) * 100;
  
  const templateData = {
    primaryColor: affinityStyle.primary,
    secondaryColor: affinityStyle.secondary,
    accentColor: affinityStyle.accent,
    emblemIcon: affinityStyle.emblem,
    rank: data.rank || 'SOOT',
    username: data.username,
    affinity: data.affinity,
    level: data.level,
    maxHp: data.maxHp,
    currentHp: data.currentHp,
    maxMana: data.maxMana,
    manaRegen: data.manaRegen,
    speed: data.speed,
    defense: data.defense || 0,
    hpPercent: hpPercent,
    gems: formatNumber(data.gems || 0),
    manaFragments: formatNumber(data.manaFragments || 0),
    exp: formatNumber(data.exp || 0),
    guildName: data.guildName || 'None',
    guildRole: data.guildRole || 'None',
    playerId: data.playerId || '#AM-00001',
    season: data.season || 'Season I'
  };
  
  let html = PLAYER_CARD_TEMPLATE;
  html = replacePlaceholders(html, templateData);
  
  const browser = await puppeteer.launch({
    args: chromium.args,
    defaultViewport: chromium.defaultViewport,
    executablePath: await chromium.executablePath(),
    headless: chromium.headless,
  });
  
  const page = await browser.newPage();
  await page.setContent(html);
  await page.setViewport({ width: 400, height: 620 });
  
  const screenshot = await page.screenshot({ type: 'png' });
  await browser.close();
  
  return screenshot;
}

module.exports = async (req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  const { type, data } = req.body;
  
  try {
    let image;
    
    if (type === 'player') {
      image = await generatePlayerCard(data);
    } else {
      return res.status(400).json({ error: 'Invalid card type' });
    }
    
    res.setHeader('Content-Type', 'image/png');
    res.status(200).send(image);
  } catch (error) {
    console.error('Error generating card:', error);
    res.status(500).json({ error: error.message });
  }
};