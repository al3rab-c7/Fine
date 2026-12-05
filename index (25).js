/* ==========================================================================
   🤝  بوت تكتات الوسطاء المتكامل  |  Middleman Ticket Bot  (discord.js v14)
   ملف واحد فقط — عدّل قسم CONFIG ثم شغّل البوت
   ========================================================================== */

const fs = require('fs');
const {
  Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle,
  ModalBuilder, TextInputBuilder, TextInputStyle, UserSelectMenuBuilder, StringSelectMenuBuilder,
  PermissionFlagsBits, ChannelType, AttachmentBuilder, SlashCommandBuilder, Events, MessageFlags,
} = require('discord.js');

console.log('🚀 بدء تشغيل البوت...');
process.on('unhandledRejection', (e) => console.error('❌ unhandledRejection:', e));
process.on('uncaughtException', (e) => console.error('❌ uncaughtException:', e));

/* ==========================================================================
   1) الإعدادات  CONFIG   ← عدّل هنا فقط
   (فعّل وضع المطور في ديسكورد ثم كليك يمين على أي شي → Copy ID)
   ========================================================================== */
const CONFIG = {
  // ⚠️ التوكن سري — لا تشاركه مع أحد. وإذا انكشف: Developer Portal → Bot → Reset Token
  token: process.env.TOKEN || 'MTU2Mjc5MjcyNzMzMzE3NTQyNg.G5iWi1.XAlrYNx_9wfNaMjvgsnFM3IGBlUJkfDYifaDwo',
  clientId: '1562792727333175426',               // آيدي البوت

  guildId: '1260746522392526900',                // آيدي السيرفر (البوت يشتغل في هذا السيرفر فقط)
  logChannelId: '1562793369426727022',        // اللوق + الترانسكربت
  ratingChannelId: '1562793323318747216',  // روم تقييم الوسطاء (عام)
  leaderboardChannelId: '1562793264661143582', // لوحة أفضل الوسطاء (خاص للإدارة العليا)
  adminRoleId: '1407789800026538116',          // رتبة الإدارة

  color: 0xf5b400,
  lineImage: '',                             // رابط صورة الخط الفاصل (اختياري)

  maxOpenPerUser: 1,                         // أقصى عدد تكتات مفتوحة للشخص
  openCooldownSec: 60,                       // كولداون فتح التكت

  // نظام التذكيرات (بالدقائق) — الرسائل تُرسل بالخاص
  reminders: {
    checkEveryMin: 1,         // كل كم دقيقة يفحص البوت
    unclaimedAfterMin: 10,    // تكت بدون وسيط: تنبيه للوسطاء + خاص للعميل
    idleAfterMin: 30,         // تكت مستلم وخامل: خاص لكل الأطراف
    idleRepeatMin: 60,        // التكرار
    ratingAfterMin: 30,       // تذكير العميل بالتقييم بالخاص
    maxReminders: 5,          // أقصى عدد تذكيرات تلقائية لكل نوع
    manualCooldownSec: 120,   // كولداون زر "تذكير بالخاص"
    deleteAfterCloseSec: 5,   // بعد القفل: يُرسل السجل ثم تُحذف القناة بعد كم ثانية
    ratingFallbackSec: 120,   // لو خاص العميل مقفل: يظهر التقييم داخل القناة وتتأخر الحذف هذي المدة
    ratingExpireHours: 72,    // صلاحية أزرار التقييم بالخاص
  },

  // ألوان الحالات
  theme: { claimed: 0x2ecc71, closed: 0xe74c3c, transfer: 0x3498db, warn: 0xe67e22, info: 0x5865f2 },

  // ==== الدرجات (من الأعلى للأدنى — الترتيب مهم) ====
  // roleId       : الرتبة الأساسية للدرجة (تشوف وتستلم تكتات هذي الدرجة)
  // extraRoleIds : رتب إضافية (اختياري) تقدر تشوف وتستلم تكتات هذي الدرجة — مثال: رتبة خاصة تخلي وسيط الثالثة يشوف الثانية
  // seesLower    : لو true تقدر رتبة هذي الدرجة تشوف وتستلم تكتات الدرجات الأدنى منها
  // desc / fee   : قيمة التريد ورسوم الوساطة (تظهر في البانل وفي التكت)
  // color        : لون الإمبيد (أي لون hex، مثل الأصفر 0xf1c40f)
  // style        : لون زر الفتح — ديسكورد يدعم 4 ألوان فقط: Success أخضر | Danger أحمر | Primary أزرق | Secondary رمادي
  //                (ما فيه زر أصفر في ديسكورد، فالثانية رمادي مع 🟡 والإمبيد أصفر)
  tiers: {
    t1: { label: 'درجة أولى',  emoji: '🔴', color: 0xe74c3c, style: 'Danger',    roleId: '1570242218030137455', extraRoleIds: [], seesLower: true,  desc: '2 أنكوندا فأكثر', fee: 'ريمي' },
    t2: { label: 'درجة ثانية', emoji: '🟡', color: 0xf1c40f, style: 'Secondary', roleId: '1570242218030137455', extraRoleIds: [], seesLower: true,  desc: 'أكثر من ربجين وحتى أقل من 2 أنكوندا', fee: 'امبي' },
    t3: { label: 'درجة ثالثة', emoji: '🟢', color: 0x2ecc71, style: 'Success',   roleId: '1570242218030137455', extraRoleIds: [], seesLower: false, desc: 'أقل من ربجين', fee: 'حبتين طماط بنفسجي أو ما يعادلها' },
  },

  ratings: { 1: '😡 سيء', 2: '😕 مقبول', 3: '🙂 جيد', 4: '😀 ممتاز', 5: '🌟 أسطوري' },

  mediatorThreads: true,   // ملف (ثريد) لكل وسيط داخل روم التقييمات يجمع كل تقييماته

  // مميزات يختارها العميل عند التقييم (حتى 25)
  ratingTags: ['⚡ سريع', '🛡️ أمين', '🧠 محترف', '🤝 متعاون', '😊 خلوق', '🐌 بطيء'],

  // مستويات الوسيط (من الأعلى للأدنى) حسب المتوسط وعدد التقييمات
  levels: [
    { name: '🌟 أسطوري', minAvg: 4.7, minCount: 20 },
    { name: '💎 محترف',  minAvg: 4.3, minCount: 10 },
    { name: '🥇 متمكن',  minAvg: 3.8, minCount: 3 },
    { name: '🆕 جديد',   minAvg: 0,   minCount: 0 },
  ],

  // مستويات العميل حسب عدد التكتات اللي فتحها (من الأعلى للأدنى) — تُعطى له كرتبة تلقائيًا (تُنشأ أول ما تنحتاج)
  clientLevels: [
    { key: 'elite',         name: '👑 عميل النخبة', min: 100, color: 0x9b59b6 },
    { key: 'distinguished', name: '💠 عميل متميّز', min: 50,  color: 0x3498db },
    { key: 'approved',      name: '✅ عميل معتمد',  min: 20,  color: 0x2ecc71 },
    { key: 'trusted',       name: '🛡️ عميل موثوق',  min: 10,  color: 0xf1c40f },
    { key: 'new',           name: '🆕 عميل جديد',   min: 1,   color: 0x95a5a6 },
  ],
};

/* ==========================================================================
   2) قاعدة البيانات (JSON)
   ========================================================================== */
const DB_FILE = './data.json';
const db = fs.existsSync(DB_FILE)
  ? JSON.parse(fs.readFileSync(DB_FILE, 'utf8'))
  : { counter: 0, tickets: {}, stats: {} };
let dirty = false;
const save = () => { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); dirty = false; };

// يطبّق نتيجة /install (آيديات الرتب والرومات) فوق الإعدادات تلقائيًا
function applySetup() {
  const x = db.setup;
  if (x) {
    Object.assign(CONFIG, { logChannelId: x.logChannelId, ratingChannelId: x.ratingChannelId, adminRoleId: x.adminRoleId, leaderboardChannelId: x.leaderboardChannelId || CONFIG.leaderboardChannelId });
    for (const k of Object.keys(CONFIG.tiers)) if (x.tiers[k]) CONFIG.tiers[k].roleId = x.tiers[k];
  }
  const r = db.roles || {}; // رتب محددة بأمر /setrole
  if (r.admin) CONFIG.adminRoleId = r.admin;
  for (const k of Object.keys(CONFIG.tiers)) if (r[k]) CONFIG.tiers[k].roleId = r[k];
  Object.assign(CONFIG, db.rooms || {}); // رومات محددة بأمر /setroom
}
applySetup();

/* ==========================================================================
   3) أدوات مساعدة
   ========================================================================== */
const P = PermissionFlagsBits;
const EPH = MessageFlags.Ephemeral;
const MIN = 60000;
const MEMBER_PERMS = [P.ViewChannel, P.SendMessages, P.ReadMessageHistory, P.AttachFiles];
const openCooldown = new Map();

const isAdmin = (m) => m.permissions.has(P.Administrator) || m.roles.cache.has(CONFIG.adminRoleId);
const tierKeys = Object.keys(CONFIG.tiers);
// كل الرتب المسموح لها تشوف/تستلم تكتات درجة معيّنة
function tierRoles(key) {
  const set = new Set([CONFIG.tiers[key].roleId, ...(CONFIG.tiers[key].extraRoleIds || [])]);
  tierKeys.slice(0, tierKeys.indexOf(key)).forEach((k) => { if (CONFIG.tiers[k].seesLower) set.add(CONFIG.tiers[k].roleId); });
  return [...set].filter((x) => /^\d{17,20}$/.test(String(x)));
}
const isMM = (m, t) => tierRoles(t.tier).some((r) => m.roles.cache.has(r));
const chName = (t, state) => `${CONFIG.tiers[t.tier].emoji}┃${state}-${t.num}`;
const note = (color, text) => new EmbedBuilder().setColor(color).setDescription(text);
const unix = (ms) => Math.floor(ms / 1000);
const stars = (n) => '⭐'.repeat(n) + '☆'.repeat(5 - n);
const getStats = (id) => { const x = (db.stats[id] ||= { count: 0, sum: 0 }); x.tags ||= {}; x.dist ||= [0, 0, 0, 0, 0]; x.claimMs ||= 0; x.claimN ||= 0; return x; };
const avgOf = (x) => (x.count ? x.sum / x.count : 0);
const levelOf = (x) => CONFIG.levels.find((l) => x.count >= l.minCount && avgOf(x) >= l.minAvg) || CONFIG.levels[CONFIG.levels.length - 1];
const score = (x) => (x.sum + 4 * 5) / (x.count + 5); // متوسط موزون يمنع تقييم واحد من تصدّر القائمة
const fmtDur = (ms) => { const m = Math.max(1, Math.round(ms / MIN)); return m < 60 ? `${m} دقيقة` : `${Math.floor(m / 60)} س ${m % 60} د`; };
const isStaff = (m, t) => isAdmin(m) || isMM(m, t);

// ---------- مستوى العميل (حسب عدد التكتات اللي فتحها) ----------
const clientCount = (id) => (db.clients && db.clients[id] ? db.clients[id].count : 0);
const clientLevelOf = (count) => CONFIG.clientLevels.find((l) => count >= l.min) || null;

async function ensureClientRole(guild, lvl) {
  db.clientRoles ||= {};
  let role = db.clientRoles[lvl.key] ? await guild.roles.fetch(db.clientRoles[lvl.key]).catch(() => null) : null;
  if (!role) {
    role = await guild.roles.create({ name: lvl.name, color: lvl.color, reason: 'رتبة مستوى عميل' });
    db.clientRoles[lvl.key] = role.id; save();
  }
  return role;
}

// يعطي العميل رتبة مستواه ويشيل رتب المستويات الثانية
async function syncClientRole(guild, userId, count) {
  const lvl = clientLevelOf(count);
  if (!lvl) return null;
  try {
    const member = await guild.members.fetch(userId);
    const role = await ensureClientRole(guild, lvl);
    const old = CONFIG.clientLevels.filter((l) => l.key !== lvl.key).map((l) => (db.clientRoles || {})[l.key]).filter((r) => r && member.roles.cache.has(r));
    if (old.length) await member.roles.remove(old);
    if (!member.roles.cache.has(role.id)) await member.roles.add(role);
  } catch (e) { console.error('⚠️ تعذر تحديث رتبة العميل (تأكد أن البوت عنده Manage Roles ورتبته فوق الرتب):', e.message); }
  return lvl;
}

// يدور على العضو باليوزر (أو الآيدي / المنشن كبديل)
async function resolveMember(guild, input) {
  const raw = String(input || '').trim();
  const id = (raw.match(/\d{15,}/) || [])[0];
  if (id) { const m = await guild.members.fetch(id).catch(() => null); if (m) return m; }
  const q = raw.replace(/^@/, '').replace(/#\d{4}$/, '').trim().toLowerCase();
  if (!q) return null;
  const found = await guild.members.search({ query: q, limit: 20 }).catch(() => null);
  if (!found) return null;
  const arr = [...found.values()];
  return arr.find((m) => m.user.username.toLowerCase() === q)
    || arr.find((m) => (m.displayName || '').toLowerCase() === q || (m.user.globalName || '').toLowerCase() === q)
    || null;
}
const isParty = (uid, t) => uid === t.owner || t.others.includes(uid);
const participants = (t) => [...new Set([t.owner, ...t.others, t.claimedBy].filter(Boolean))];
const link = (cid) => `https://discord.com/channels/${CONFIG.guildId}/${cid}`;

const row = (...c) => new ActionRowBuilder().addComponents(...c);
const btn = (id, label, style, emoji) => {
  const b = new ButtonBuilder().setCustomId(id).setLabel(label).setStyle(style);
  if (emoji) b.setEmoji(emoji);
  return b;
};

// ---------- رسائل الخاص ----------
async function dm(userId, channelId, title, desc, color = CONFIG.color, files = []) {
  try {
    const user = await client.users.fetch(userId);
    const payload = { embeds: [new EmbedBuilder().setColor(color).setTitle(title).setDescription(desc).setTimestamp()], files };
    if (channelId) payload.components = [row(new ButtonBuilder().setLabel('فتح التكت').setStyle(ButtonStyle.Link).setURL(link(channelId)))];
    await user.send(payload);
    return true;
  } catch { return false; }
}
const dmAll = (ids, ...args) => Promise.all(ids.map((id) => dm(id, ...args)));

// ---------- بانل التكت ----------
function ticketEmbed(t) {
  const tier = CONFIG.tiers[t.tier], th = CONFIG.theme;
  const closed = t.status === 'closed';
  const color = closed ? 0x95a5a6 : tier.color;
  const status = closed ? '🔴 مقفل' : t.claimedBy ? '🟢 قيد التنفيذ' : '🟡 بانتظار وسيط';
  return new EmbedBuilder().setColor(color)
    .setAuthor({ name: `${tier.emoji} ${tier.label}` })
    .setTitle(`تكت وساطة #${t.num}`)
    .addFields(
      { name: '👤 العميل', value: `<@${t.owner}>` + (clientLevelOf(clientCount(t.owner)) ? `\n${clientLevelOf(clientCount(t.owner)).name} • ${clientCount(t.owner)} تكت` : ''), inline: true },
      { name: '🤝 الطرف الآخر', value: `<@${t.other}>`, inline: true },
      { name: '🛡️ الوسيط', value: t.claimedBy ? `<@${t.claimedBy}>` : '—', inline: true },
      { name: '📦 السلع المتبادلة', value: `**${t.items}**` },
      { name: '📝 التفاصيل', value: t.details },
      { name: '📊 الحالة', value: status, inline: true },
      { name: '🕒 فُتح', value: `<t:${unix(t.createdAt)}:R>`, inline: true },
      { name: '💰 رسوم الوساطة', value: tier.fee, inline: true },
    )
    .setFooter({ text: closed ? 'تم قفل التكت' : t.claimedBy ? 'الوسيط يعمل على الصفقة' : 'بانتظار استلام أحد الوسطاء' });
}

const ticketControls = (t) => [
  row(
    btn('claim', t.claimedBy ? 'تم الاستلام' : 'استلام', ButtonStyle.Success, '🙋').setDisabled(!!t.claimedBy),
    btn('release', 'تحرير الاستلام', ButtonStyle.Secondary, '↩️').setDisabled(!t.claimedBy),
    btn('add', 'إضافة شخص', ButtonStyle.Primary, '➕'),
    btn('remove', 'إزالة شخص', ButtonStyle.Secondary, '➖'),
    btn('remind', 'تذكير بالخاص', ButtonStyle.Secondary, '📩'),
  ),
  row(
    btn('transfer', 'نقل الدرجة', ButtonStyle.Secondary, '🔀'),
    btn('call', 'استدعاء الإدارة', ButtonStyle.Secondary, '🔔'),
    btn('close', 'قفل التكت', ButtonStyle.Danger, '🔒'),
  ),
];

// ---------- قفل الكتابة على الوسيط المستلم فقط ----------
// عند الاستلام: باقي الوسطاء (رتب الدرجة) يشوفون التكت لكن ما يقدرون يكتبون، والمستلم + الأطراف + الإدارة يكتبون عادي
async function lockToClaimer(ch, t, uid) {
  for (const r of tierRoles(t.tier)) await ch.permissionOverwrites.edit(r, { SendMessages: false }).catch(() => {});
  await ch.permissionOverwrites.edit(uid, { ViewChannel: true, SendMessages: true, ReadMessageHistory: true, AttachFiles: true }).catch(() => {});
}
// عند التحرير/النقل: يرجع الكتابة لكل الوسطاء ويشيل صلاحية المستلم الخاصة (إلا لو هو طرف في التكت)
async function unlockClaimer(ch, t, uid) {
  for (const r of tierRoles(t.tier)) await ch.permissionOverwrites.edit(r, { SendMessages: true }).catch(() => {});
  if (uid && !isParty(uid, t)) await ch.permissionOverwrites.delete(uid).catch(() => {});
}

async function refreshPanel(ch, t) {
  const m = await ch.messages.fetch(t.panelId).catch(() => null);
  if (m) await m.edit({ embeds: [ticketEmbed(t)], components: t.status === 'open' ? ticketControls(t) : [] });
}

// كاتيجوري مستقلة لكل درجة، يشوفها فقط الوسطاء الذين حددت رتبهم (+ الإدارة)
const categoryPerms = (guild, key) => [
  { id: guild.id, deny: [P.ViewChannel] },
  ...tierRoles(key).filter((id) => guild.roles.cache.has(id)).map((id) => ({ id, allow: [P.ViewChannel, P.ReadMessageHistory] })),
  ...(guild.roles.cache.has(CONFIG.adminRoleId) ? [{ id: CONFIG.adminRoleId, allow: [P.ViewChannel, P.ReadMessageHistory] }] : []),
];

async function ensureCategory(guild, key) {
  const tier = CONFIG.tiers[key];
  db.categories ||= {};
  let cat = db.categories[key] ? await guild.channels.fetch(db.categories[key]).catch(() => null) : null;
  if (cat && guild.channels.cache.filter((c) => c.parentId === cat.id).size >= 50) cat = null; // امتلأت → كاتيجوري جديدة
  if (!cat) {
    cat = await guild.channels.create({
      name: `${tier.emoji}┃تكتات ${tier.label}`, type: ChannelType.GuildCategory, permissionOverwrites: categoryPerms(guild, key),
    });
    db.categories[key] = cat.id; save();
  }
  return cat;
}

async function syncCategories(guild) {
  for (const key of Object.keys(db.categories || {})) {
    const cat = await guild.channels.fetch(db.categories[key]).catch(() => null);
    if (cat) await cat.permissionOverwrites.set(categoryPerms(guild, key));
  }
}

/* ---------- المحادثة: جلب + نص + HTML + مقاطع للقراءة داخل ديسكورد ---------- */
async function fetchAll(channel) {
  const all = []; let last;
  for (let n = 0; n < 50; n++) {
    const batch = await channel.messages.fetch({ limit: 100, before: last });
    if (!batch.size) break;
    all.push(...batch.values()); last = batch.last().id;
  }
  return all.reverse();
}

function msgText(m) {
  let out = m.content || '';
  for (const e of m.embeds) out += `\n[إمبيد] ${[e.title, e.description, ...(e.fields || []).map((f) => `${f.name}: ${f.value}`)].filter(Boolean).join(' | ')}`;
  for (const a of m.attachments.values()) out += `\n[مرفق] ${a.url}`;
  return out.trim() || '(رسالة فارغة)';
}

const transcriptTxt = (msgs) => msgs.map((m) => `[${m.createdAt.toISOString()}] ${m.author.tag}: ${msgText(m)}`).join('\n') || 'لا توجد رسائل';

const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function transcriptHtml(t, msgs, names) {
  const tier = CONFIG.tiers[t.tier];
  const rows = msgs.map((m) =>
    `<div class="m"><div class="h"><b>${esc(m.author.username)}</b>${m.author.bot ? '<span class="bot">APP</span>' : ''}<span class="t">${esc(m.createdAt.toLocaleString('ar-SA'))}</span></div><div class="c">${esc(msgText(m))}</div></div>`).join('');
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>تكت #${t.num}</title>
<style>body{background:#313338;color:#dbdee1;font-family:system-ui,sans-serif;margin:0 auto;padding:16px;max-width:820px}h1{font-size:18px;color:#fff}.i{background:#2b2d31;border-radius:8px;padding:10px 14px;margin:0 0 14px;font-size:14px;line-height:1.9}.m{padding:8px 0;border-bottom:1px solid #3f4147}.h b{color:#fff}.t{color:#949ba4;font-size:12px;margin-inline-start:8px}.bot{background:#5865f2;color:#fff;font-size:10px;border-radius:4px;padding:1px 5px;margin-inline-start:6px}.c{white-space:pre-wrap;word-break:break-word;margin-top:2px}</style></head><body>
<h1>${tier.emoji} تكت وساطة #${t.num} — ${esc(tier.label)}</h1>
<div class="i">العميل: ${esc(names.owner)}<br>الطرف الآخر: ${esc(names.other)}<br>الوسيط: ${esc(names.mm)}<br>السلع: ${esc(t.items)}<br>عدد الرسائل: ${msgs.length}</div>${rows}</body></html>`;
}

function buildChunks(msgs) {
  const lines = msgs.map((m) => { const x = `**${m.author.username}** • <t:${unix(m.createdTimestamp)}:t>\n${msgText(m)}`; return x.length > 3500 ? x.slice(0, 3500) + '…' : x; });
  const chunks = []; let cur = '';
  for (const l of lines) {
    if (cur && (cur + '\n\n' + l).length > 3800) { chunks.push(cur); cur = l; } else cur = cur ? cur + '\n\n' + l : l;
  }
  if (cur) chunks.push(cur);
  return chunks;
}

/* ---------- التقييم (بالخاص، ويعتمد على رقم التكت لأن القناة تُحذف) ---------- */
const ticketEntry = (num) => Object.entries(db.tickets).find(([, t]) => String(t.num) === String(num));

const ratingRows = (t) => [
  row(new StringSelectMenuBuilder().setCustomId(`rate_tags:${t.num}`).setPlaceholder('اختر مميزات الوسيط (اختياري)')
    .setMinValues(0).setMaxValues(CONFIG.ratingTags.length)
    .addOptions(CONFIG.ratingTags.map((x, n) => ({ label: x, value: String(n) })))),
  row(...[1, 2, 3, 4, 5].map((n) =>
    btn(`rate:${t.num}:${n}`, CONFIG.ratings[n], n >= 4 ? ButtonStyle.Success : n === 3 ? ButtonStyle.Primary : ButtonStyle.Secondary))),
];

async function sendRatingPrompt(t, reminder = false) {
  const user = await client.users.fetch(t.owner).catch(() => null);
  if (!user) return false;
  return user.send({
    embeds: [new EmbedBuilder().setColor(CONFIG.color).setTitle(reminder ? '⭐ ما قيّمت الوسيط بعد' : '⭐ قيّم الوسيط')
      .setDescription(`تم قفل التكت #${t.num}.\nاختر مميزات الوسيط <@${t.claimedBy}> ثم قيّمه من الأزرار.\nتقييمك يظهر في روم تقييم الوسطاء ويساعد غيرك.`)],
    components: ratingRows(t),
  }).then(() => true).catch(() => false);
}

/* ---------- قفل التكت: سجل كامل + محادثة قابلة للقراءة + تقييم + حذف تلقائي ---------- */
async function closeTicket(channel, t, closerId) {
  const msgs = await fetchAll(channel);
  const [ownerU, otherU, mmU] = await Promise.all([t.owner, t.other, t.claimedBy].map((id) => (id ? client.users.fetch(id).catch(() => null) : null)));
  const names = { owner: ownerU ? ownerU.username : t.owner, other: otherU ? otherU.username : t.other, mm: mmU ? mmU.username : '—' };
  const htmlBuf = Buffer.from(transcriptHtml(t, msgs, names), 'utf8');
  const txtBuf = Buffer.from(transcriptTxt(msgs), 'utf8');
  const files = () => [new AttachmentBuilder(htmlBuf, { name: `ticket-${t.num}.html` }), new AttachmentBuilder(txtBuf, { name: `ticket-${t.num}.txt` })];

  // 1) السجل الكامل (روم خاص)
  const log = await client.channels.fetch(CONFIG.logChannelId).catch(() => null);
  if (log) {
    const extra = t.others.filter((x) => x !== t.other).map((x) => `<@${x}>`).join(' ') || '—';
    const lm = await log.send({
      embeds: [new EmbedBuilder().setColor(CONFIG.tiers[t.tier].color)
        .setTitle(`📁 سجل التكت #${t.num} — ${CONFIG.tiers[t.tier].label}`)
        .addFields(
          { name: '👤 معلومات المنشئ', value: `المنشئ: <@${t.owner}>\nاسم المستخدم: @${names.owner}\nID: \`${t.owner}\`` + (clientLevelOf(clientCount(t.owner)) ? `\nالمستوى: ${clientLevelOf(clientCount(t.owner)).name} (${clientCount(t.owner)} تكت)` : '') },
          { name: '🤝 الطرف الآخر', value: `<@${t.other}>`, inline: true },
          { name: '🛡️ الوسيط المستلم', value: t.claimedBy ? `<@${t.claimedBy}>` : 'لم يُستلم', inline: true },
          { name: '🔒 قفل بواسطة', value: `<@${closerId}>`, inline: true },
          { name: '📦 السلع', value: t.items },
          { name: '📝 التفاصيل', value: t.details },
          { name: '🕒 فُتح', value: `<t:${unix(t.createdAt)}:f>`, inline: true },
          { name: '⚡ سرعة الاستلام', value: t.claimedAt ? fmtDur(t.claimedAt - t.createdAt) : 'لم يُستلم', inline: true },
          { name: '⏱️ مدة التكت', value: fmtDur(t.closedAt - t.createdAt), inline: true },
          { name: '➕ أشخاص أُضيفوا', value: extra, inline: true },
          { name: '💬 عدد الرسائل', value: `${msgs.length}`, inline: true },
          { name: '⭐ التقييم', value: t.claimedBy ? '⏳ بانتظار تقييم العميل' : 'لا يوجد وسيط', inline: true },
        )
        .setFooter({ text: 'اضغط "عرض التكت" لقراءة المحادثة • الملفات المرفقة للحفظ' })],
      files: files(),
    });
    t.logMsgId = lm.id; save();
    // ثريد داخل السجل فيه المحادثة كاملة للقراءة مباشرة
    const thread = await lm.startThread({ name: `ticket-${t.num} • المحادثة`, autoArchiveDuration: 10080 }).catch(() => null);
    if (thread) {
      for (const chunk of buildChunks(msgs).slice(0, 60)) await thread.send({ embeds: [new EmbedBuilder().setColor(0x2b2d31).setDescription(chunk)] }).catch(() => {});
      await lm.edit({ components: [row(new ButtonBuilder().setLabel('عرض التكت').setStyle(ButtonStyle.Link).setURL(thread.url))] }).catch(() => {});
    }
  }

  // 2) خاص للأطراف: إشعار القفل + نسخة المحادثة
  await Promise.all(participants(t).map((u) => dm(u, null, `🔒 تم قفل التكت #${t.num}`, 'مرفق نسخة من المحادثة (افتح ملف HTML بالمتصفح).', CONFIG.theme.closed, files())));

  // 3) التقييم بالخاص (وإن كان الخاص مقفل يظهر في القناة قبل الحذف)
  let wait = CONFIG.reminders.deleteAfterCloseSec;
  if (t.claimedBy) {
    if (!(await sendRatingPrompt(t))) {
      await channel.send({ content: `<@${t.owner}>`, embeds: [note(CONFIG.theme.warn, '⭐ خاصك مقفل، قيّم الوسيط من هنا قبل حذف القناة')], components: ratingRows(t) }).catch(() => {});
      wait = CONFIG.reminders.ratingFallbackSec;
    }
  } else delete db.tickets[channel.id];
  save();

  // 4) حذف القناة تلقائيًا
  setTimeout(() => channel.delete().catch(() => {}), wait * 1000);
}

/* ==========================================================================
   4) الأوامر: /setup  و  /stats
   ========================================================================== */
async function sendPanel(channel) {
  const head = new EmbedBuilder().setColor(CONFIG.color).setTitle('🤝 نظام الوساطة')
    .setDescription('اختر درجة الوسيط المناسبة لقيمة صفقتك واضغط الزر لفتح تكت.\n📩 تصلك إشعارات التكت بالخاص، فتأكد أن خاصك مفتوح.');
  const cards = Object.values(CONFIG.tiers).map((t) => new EmbedBuilder().setColor(t.color).setTitle(`${t.emoji} ${t.label}`).setDescription(`📦 **قيمة التريد:** ${t.desc}\n💰 **رسوم الوساطة:** ${t.fee}`));
  const buttons = row(...Object.entries(CONFIG.tiers).map(([k, t]) => btn(`open:${k}`, t.label, ButtonStyle[t.style] || ButtonStyle.Primary, t.emoji)));
  await channel.send({ embeds: [head, ...cards], components: [buttons] });
}

async function handleSetup(i) {
  await i.deferReply({ flags: EPH });
  await sendPanel(i.channel);
  return i.editReply({ content: '✅ تم إرسال البانل' });
}

/* تثبيت تلقائي: ينشئ الرتب والرومات ويحفظ الآيديات بدون أي إعداد يدوي */
async function handleInstall(i) {
  if (db.setup) return i.reply({ content: '⚠️ النظام مثبّت مسبقًا. لإعادة التثبيت احذف `setup` من data.json ثم شغّل الأمر.', flags: EPH });
  await i.deferReply({ flags: EPH });
  const g = i.guild;
  const mkRole = (name, color) => g.roles.create({ name, color, reason: 'تثبيت نظام الوسطاء' });
  const admin = await mkRole('إدارة الوسطاء', 0xe74c3c);
  const tiers = {};
  for (const [k, t] of Object.entries(CONFIG.tiers)) tiers[k] = (await mkRole(`وسيط ${t.label}`, t.color)).id;

  const hidden = [
    { id: g.id, deny: [P.ViewChannel] },
    { id: admin.id, allow: [P.ViewChannel, P.SendMessages, P.ReadMessageHistory] },
  ];
  const readOnly = [{ id: g.id, deny: [P.SendMessages, P.SendMessagesInThreads, P.CreatePublicThreads, P.CreatePrivateThreads], allow: [P.ViewChannel, P.ReadMessageHistory] }];
  const text = (name, overwrites) => g.channels.create({ name, type: ChannelType.GuildText, permissionOverwrites: overwrites });

  const log = await text('📁┃سجل-التكتات', hidden);
  const rating = await text('⭐┃تقييم-الوسطاء', readOnly);
  const board = await text('🏆┃أفضل-الوسطاء', hidden);
  const panel = await text('🤝┃طلب-وسيط', readOnly);

  db.setup = { logChannelId: log.id, ratingChannelId: rating.id, leaderboardChannelId: board.id, adminRoleId: admin.id, tiers };
  save(); applySetup();
  for (const k of Object.keys(CONFIG.tiers)) await ensureCategory(g, k);
  await sendPanel(panel);
  updateLeaderboard().catch(() => {});
  return i.editReply(
    `✅ تم التثبيت بالكامل!\n\n• البانل: <#${panel.id}>\n• التقييمات: <#${rating.id}>\n• السجل الكامل (للإدارة فقط): <#${log.id}>\n• لوحة الأفضل (للإدارة فقط): <#${board.id}>\n\n` +
    `الآن أعطِ الرتب للوسطاء:\n<@&${admin.id}> الإدارة\n${Object.values(tiers).map((r) => `<@&${r}>`).join('\n')}\n\nوتقدر تعدّل من يشوف أي درجة من CONFIG.tiers (راجع /access).`
  );
}

/* تحديد الرتبة المسؤولة عن كل درجة من داخل ديسكورد بدون تعديل الكود */
async function handleSetRole(i) {
  await i.deferReply({ flags: EPH });
  const key = i.options.getString('tier'), role = i.options.getRole('role');
  (db.roles ||= {})[key] = role.id; save(); applySetup();
  await syncCategories(i.guild).catch(() => {});
  const label = key === 'admin' ? 'الإدارة' : CONFIG.tiers[key].label;
  return i.editReply({
    embeds: [note(CONFIG.theme.claimed, `✅ الرتبة المسؤولة عن **${label}** الآن <@&${role.id}>\nتنطبق على التكتات الجديدة مباشرة (والقديمة تبقى كما هي).`)],
    allowedMentions: { parse: [] },
  });
}

/* تحديد الرومات من داخل ديسكورد: السجل الكامل / التقييمات / لوحة الأفضل */
async function handleSetRoom(i) {
  const key = i.options.getString('type'), ch = i.options.getChannel('channel');
  (db.rooms ||= {})[key] = ch.id;
  if (key === 'leaderboardChannelId') db.leaderboardMsgId = null;
  save(); applySetup();
  if (key === 'leaderboardChannelId') updateLeaderboard().catch(() => {});
  const priv = key !== 'ratingChannelId';
  return i.reply({
    embeds: [note(CONFIG.theme.claimed, `✅ تم تحديد <#${ch.id}>` + (priv ? '\n🔒 تأكد أن هذا الروم خاص ويشوفه فقط من تبي (الإدارة العليا).' : '\n📖 خلّ الروم للقراءة فقط للأعضاء (البوت وحده ينشر فيه)، وأعطِ البوت صلاحية إنشاء الثريدات.'))],
    flags: EPH,
  });
}

async function handleAccess(i) {
  const lines = tierKeys.map((k) => `${CONFIG.tiers[k].emoji} **${CONFIG.tiers[k].label}**\n${tierRoles(k).map((r) => `<@&${r}>`).join(' ')}`);
  return i.reply({
    embeds: [new EmbedBuilder().setColor(CONFIG.color).setTitle('🔐 من يشوف ويستلم كل درجة').setDescription(lines.join('\n\n') + '\n\n🛡️ الإدارة تشوف كل التكتات')],
    flags: EPH, allowedMentions: { parse: [] },
  });
}

function profileEmbed(id, x, user) {
  const total = x.count || 1;
  const bars = [5, 4, 3, 2, 1].map((n) => { const c = x.dist[n - 1], f = Math.round((c / total) * 10); return `${n}★ ${'█'.repeat(f)}${'░'.repeat(10 - f)} ${c}`; }).join('\n');
  const tags = Object.entries(x.tags).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `${CONFIG.ratingTags[k]} ×${v}`).join(' · ') || '—';
  const e = new EmbedBuilder().setColor(CONFIG.color).setTitle(`📋 ملف الوسيط ${user ? user.username : ''}`)
    .setDescription(`<@${id}> — ${levelOf(x).name}`)
    .addFields(
      { name: 'المتوسط', value: `${stars(Math.round(avgOf(x)))} **${avgOf(x).toFixed(2)}** / 5`, inline: true },
      { name: 'عدد التقييمات', value: `${x.count}`, inline: true },
      { name: 'توزيع التقييمات', value: '```\n' + bars + '\n```' },
      { name: 'أبرز المميزات', value: tags },
    ).setFooter({ text: 'يتحدث تلقائيًا بعد كل تقييم' });
  if (user) e.setThumbnail(user.displayAvatarURL());
  return e;
}

// ثريد لكل وسيط داخل روم التقييمات (عام): أول رسالة ملفه المحدّث، وتحتها كل تقييماته
async function updateProfile(id) {
  if (!CONFIG.mediatorThreads) return null;
  const root = await client.channels.fetch(CONFIG.ratingChannelId).catch(() => null);
  if (!root) return null;
  const x = getStats(id);
  const user = await client.users.fetch(id).catch(() => null);
  const embed = profileEmbed(id, x, user);
  const pr = (db.profiles ||= {})[id];
  let thread = pr ? await root.threads.fetch(pr.threadId).catch(() => null) : null;
  if (thread && thread.archived) await thread.setArchived(false).catch(() => {});
  if (!thread) {
    thread = await root.threads.create({ name: `⭐ ${user ? user.username : id}`, type: ChannelType.PublicThread, autoArchiveDuration: 10080 }).catch(() => null);
    if (!thread) return null;
    const m = await thread.send({ embeds: [embed] });
    db.profiles[id] = { threadId: thread.id, msgId: m.id }; save();
    return { thread };
  }
  const msg = await thread.messages.fetch(pr.msgId).catch(() => null);
  if (msg) await msg.edit({ embeds: [embed] });
  return { thread };
}

function leaderboardEmbed() {
  const all = Object.entries(db.stats).filter(([, x]) => x.count > 0);
  const medals = ['🥇', '🥈', '🥉'];
  const top = [...all].sort((a, b) => score(b[1]) - score(a[1])).slice(0, 10);
  const fast = all.filter(([, x]) => x.claimN >= 3).sort((a, b) => a[1].claimMs / a[1].claimN - b[1].claimMs / b[1].claimN).slice(0, 3);
  const e = new EmbedBuilder().setColor(CONFIG.color).setTitle('🏆 لوحة أفضل الوسطاء')
    .setDescription(top.map(([id, x], n) => `${medals[n] || `**${n + 1}.**`} <@${id}> — ${levelOf(x).name}\n┗ ${stars(Math.round(avgOf(x)))} **${avgOf(x).toFixed(2)}** • ${x.count} تقييم`).join('\n\n') || 'لا توجد تقييمات بعد')
    .setFooter({ text: 'الترتيب يعتمد على المتوسط وعدد التقييمات • يتحدث تلقائيًا' }).setTimestamp();
  if (fast.length) e.addFields({ name: '⚡ الأسرع استلامًا', value: fast.map(([id, x]) => `<@${id}> — ${fmtDur(x.claimMs / x.claimN)}`).join('\n') });
  return e;
}

// لوحة الأفضل: رسالة واحدة تتحدث تلقائيًا في روم خاص
async function updateLeaderboard() {
  const id = CONFIG.leaderboardChannelId;
  if (!id || id.startsWith('PUT_')) return;
  const ch = await client.channels.fetch(id).catch(() => null);
  if (!ch) return;
  const msg = db.leaderboardMsgId ? await ch.messages.fetch(db.leaderboardMsgId).catch(() => null) : null;
  if (msg) return msg.edit({ embeds: [leaderboardEmbed()] });
  const m = await ch.send({ embeds: [leaderboardEmbed()] });
  db.leaderboardMsgId = m.id; save();
}

async function handleStats(i) {
  const u = i.options.getUser('user');
  if (!u) return i.reply({ embeds: [leaderboardEmbed()], flags: EPH });
  const x = db.stats[u.id];
  if (!x || !x.count) return i.reply({ content: 'لا توجد تقييمات لهذا الوسيط', flags: EPH });
  const tags = Object.entries(x.tags || {}).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${CONFIG.ratingTags[k]} ×${v}`).join(' · ') || '—';
  return i.reply({
    flags: EPH,
    embeds: [new EmbedBuilder().setColor(CONFIG.color).setTitle(`📊 ${u.username}`).setThumbnail(u.displayAvatarURL()).addFields(
      { name: 'المستوى', value: levelOf(x).name, inline: true },
      { name: 'المتوسط', value: `${stars(Math.round(avgOf(x)))} ${avgOf(x).toFixed(2)}`, inline: true },
      { name: 'التقييمات', value: `${x.count}`, inline: true },
      { name: 'أبرز المميزات', value: tags },
      { name: 'متوسط سرعة الاستلام', value: x.claimN ? fmtDur(x.claimMs / x.claimN) : '—' },
    )],
  });
}

/* ==========================================================================
   5) الأزرار
   ========================================================================== */
async function handleButton(i) {
  const [action, arg, arg2] = i.customId.split(':');

  /* ----- فتح تكت ----- */
  if (action === 'open') {
    const openCount = Object.values(db.tickets).filter((t) => t.owner === i.user.id && t.status === 'open').length;
    if (openCount >= CONFIG.maxOpenPerUser) {
      const [cid] = Object.entries(db.tickets).find(([, t]) => t.owner === i.user.id && t.status === 'open');
      return i.reply({ content: `❌ عندك تكت مفتوح: <#${cid}>`, flags: EPH });
    }
    const left = (openCooldown.get(i.user.id) || 0) + CONFIG.openCooldownSec * 1000 - Date.now();
    if (left > 0) return i.reply({ content: `⏳ انتظر ${Math.ceil(left / 1000)} ثانية`, flags: EPH });
    return i.showModal(
      new ModalBuilder().setCustomId(`open_modal:${arg}`).setTitle(`تكت ${CONFIG.tiers[arg].label}`).addComponents(
        row(new TextInputBuilder().setCustomId('other').setLabel('يوزر الطرف الآخر').setPlaceholder('مثال: username (بدون @)').setStyle(TextInputStyle.Short).setRequired(true)),
        row(new TextInputBuilder().setCustomId('items').setLabel('السلع المتبادلة (مقابل ماذا؟)').setStyle(TextInputStyle.Short).setRequired(true)),
        row(new TextInputBuilder().setCustomId('details').setLabel('تفاصيل الصفقة').setStyle(TextInputStyle.Paragraph).setRequired(false)),
      ),
    );
  }

  /* ----- تقييم (من الخاص) ----- */
  if (action === 'rate') {
    const entry = ticketEntry(arg);
    if (!entry) return i.reply({ content: '❌ انتهت صلاحية هذا التقييم', flags: EPH });
    const rt = entry[1];
    if (i.user.id !== rt.owner) return i.reply({ content: '❌ فقط صاحب التكت يقيّم', flags: EPH });
    if (rt.rated) return i.reply({ content: '✅ تم التقييم مسبقًا', flags: EPH });
    return i.showModal(
      new ModalBuilder().setCustomId(`rate_modal:${arg}:${arg2}`).setTitle('تعليق إضافي').addComponents(
        row(new TextInputBuilder().setCustomId('comment').setLabel('تعليقك على الوسيط').setStyle(TextInputStyle.Paragraph).setRequired(false)),
      ),
    );
  }

  const t = db.tickets[i.channelId];
  if (!t) return i.reply({ content: '❌ هذا ليس تكت', flags: EPH });

  /* ----- استلام ----- */
  if (action === 'claim') {
    if (!isStaff(i.member, t)) return i.reply({ content: `❌ هذا التكت لوسطاء ${CONFIG.tiers[t.tier].label} فقط`, flags: EPH });
    if (isParty(i.user.id, t)) return i.reply({ content: '❌ ما تقدر تستلم تكت أنت طرف فيه', flags: EPH });
    if (t.claimedBy) return i.reply({ content: '❌ تم استلامه مسبقًا', flags: EPH });
    t.claimedBy = i.user.id; t.claimedAt = Date.now(); t.lastActivity = Date.now();
    if (!t.firstClaimed) { t.firstClaimed = true; const st = getStats(i.user.id); st.claimMs += t.claimedAt - t.createdAt; st.claimN += 1; }
    save();
    await i.update({ embeds: [ticketEmbed(t)], components: ticketControls(t) });
    await lockToClaimer(i.channel, t, i.user.id);
    await i.channel.send({ embeds: [note(CONFIG.theme.claimed, `✅ استلم التكت الوسيط <@${i.user.id}>`)] });
    await dmAll([t.owner, ...t.others], i.channelId, '✅ تم استلام تكتك', `الوسيط <@${i.user.id}> استلم التكت #${t.num} وبدأ العمل عليه.`, 0x2ecc71);
    return i.channel.setName(chName(t, 'claimed')).catch(() => {});
  }

  /* ----- تحرير الاستلام ----- */
  if (action === 'release') {
    if (t.claimedBy !== i.user.id && !isAdmin(i.member)) return i.reply({ content: '❌ فقط الوسيط المستلم أو الإدارة', flags: EPH });
    const prevMM = t.claimedBy;
    t.claimedBy = null; t.unclaimedCount = 0; t.lastUnclaimed = Date.now(); save();
    await i.update({ embeds: [ticketEmbed(t)], components: ticketControls(t) });
    await unlockClaimer(i.channel, t, prevMM);
    await i.channel.send({ content: `<@&${CONFIG.tiers[t.tier].roleId}>`, embeds: [note(CONFIG.theme.warn, `↩️ حرّر <@${i.user.id}> التكت — بانتظار وسيط جديد`)], allowedMentions: { roles: [CONFIG.tiers[t.tier].roleId] } });
    return i.channel.setName(chName(t, 'ticket')).catch(() => {});
  }

  /* ----- إضافة / إزالة ----- */
  if (action === 'add' || action === 'remove') {
    if (!(isStaff(i.member, t) || i.user.id === t.owner)) return i.reply({ content: '❌ ما عندك صلاحية', flags: EPH });
    return i.reply({
      components: [row(new UserSelectMenuBuilder().setCustomId(`${action}_user`).setPlaceholder(action === 'add' ? 'اختر الشخص للإضافة' : 'اختر الشخص للإزالة'))],
      flags: EPH,
    });
  }

  /* ----- نقل الدرجة ----- */
  if (action === 'transfer') {
    if (!isStaff(i.member, t)) return i.reply({ content: '❌ فقط الوسطاء والإدارة', flags: EPH });
    const opts = Object.entries(CONFIG.tiers).filter(([k]) => k !== t.tier).map(([k, v]) => ({ label: v.label, value: k, description: v.desc }));
    return i.reply({ components: [row(new StringSelectMenuBuilder().setCustomId('transfer_tier').setPlaceholder('اختر الدرجة الجديدة').addOptions(opts))], flags: EPH });
  }

  /* ----- تذكير بالخاص (يدوي) ----- */
  if (action === 'remind') {
    if (!(isStaff(i.member, t) || i.user.id === t.owner)) return i.reply({ content: '❌ ما عندك صلاحية', flags: EPH });
    const left = (t.lastManual || 0) + CONFIG.reminders.manualCooldownSec * 1000 - Date.now();
    if (left > 0) return i.reply({ content: `⏳ انتظر ${Math.ceil(left / 1000)} ثانية قبل تذكير جديد`, flags: EPH });
    t.lastManual = Date.now(); save();
    await i.deferReply({ flags: EPH });
    const targets = participants(t).filter((x) => x !== i.user.id);
    const res = await Promise.all(targets.map(async (u) => [u, await dm(u, i.channelId, '📩 تذكير بتكتك',
      `<@${i.user.id}> يذكّرك بالتكت #${t.num}. ادخل وتابع الصفقة.`)]));
    const ok = res.filter(([, r]) => r).map(([u]) => `<@${u}>`);
    const bad = res.filter(([, r]) => !r).map(([u]) => `<@${u}>`);
    return i.editReply({
      content: (ok.length ? `📩 تم إرسال التذكير إلى: ${ok.join(' ')}` : 'لا أحد لتذكيره') +
        (bad.length ? `\n⚠️ تعذر (الخاص مقفل): ${bad.join(' ')}` : ''),
      allowedMentions: { parse: [] },
    });
  }

  /* ----- استدعاء الإدارة ----- */
  if (action === 'call') {
    if (!(isParty(i.user.id, t) || isStaff(i.member, t))) return i.reply({ content: '❌ ما عندك صلاحية', flags: EPH });
    return i.reply({ content: `<@&${CONFIG.adminRoleId}>`, embeds: [note(CONFIG.theme.warn, `🔔 <@${i.user.id}> يطلب الإدارة في هذا التكت`)], allowedMentions: { roles: [CONFIG.adminRoleId] } });
  }

  /* ----- قفل (فوري بدون تأكيد) ----- */
  if (action === 'close') {
    if (t.status !== 'open') return i.reply({ content: '❌ التكت مقفل', flags: EPH });
    const ok = isAdmin(i.member) || isParty(i.user.id, t) || t.claimedBy === i.user.id || (!t.claimedBy && isStaff(i.member, t));
    if (!ok) return i.reply({ content: '❌ ما عندك صلاحية قفل هذا التكت', flags: EPH });
    t.status = 'closed'; t.closedAt = Date.now(); save();
    await i.reply({ embeds: [note(CONFIG.theme.closed, `🔒 قفل <@${i.user.id}> التكت — جاري إرسال السجل، وستُحذف القناة تلقائيًا`)] });
    return closeTicket(i.channel, t, i.user.id);
  }
}

/* ==========================================================================
   6) القوائم (إضافة / إزالة / نقل الدرجة)
   ========================================================================== */
async function handleSelect(i) {
  /* ----- مميزات التقييم (بالخاص) ----- */
  if (i.customId.startsWith('rate_tags:')) {
    const entry = ticketEntry(i.customId.split(':')[1]);
    if (!entry) return i.reply({ content: '❌ انتهت صلاحية هذا التقييم', flags: EPH });
    if (i.user.id !== entry[1].owner) return i.reply({ content: '❌ فقط صاحب التكت يقيّم', flags: EPH });
    entry[1].ratingTags = i.values; save();
    return i.deferUpdate();
  }

  const t = db.tickets[i.channelId];
  if (!t) return i.reply({ content: '❌ هذا ليس تكت', flags: EPH });

  /* ----- نقل الدرجة ----- */
  if (i.customId === 'transfer_tier') {
    const old = t.tier, nt = i.values[0], prevMM = t.claimedBy;
    if (old === nt) return i.update({ content: 'نفس الدرجة', components: [] });
    await i.update({ content: `✅ تم النقل إلى ${CONFIG.tiers[nt].label}`, components: [] });
    const oldRoles = tierRoles(old), newRoles = tierRoles(nt);
    for (const r of oldRoles.filter((x) => !newRoles.includes(x))) await i.channel.permissionOverwrites.delete(r).catch(() => {});
    for (const r of newRoles) await i.channel.permissionOverwrites.edit(r, { ViewChannel: true, SendMessages: true, ReadMessageHistory: true, AttachFiles: true });
    if (prevMM && !isParty(prevMM, t)) await i.channel.permissionOverwrites.delete(prevMM).catch(() => {}); // يشيل صلاحية المستلم القديم
    await i.channel.setParent((await ensureCategory(i.guild, nt)).id, { lockPermissions: false }).catch(() => {});
    t.tier = nt; t.claimedBy = null; t.unclaimedCount = 0; t.lastUnclaimed = Date.now(); save();
    await refreshPanel(i.channel, t);
    await i.channel.setName(chName(t, 'ticket')).catch(() => {});
    await i.channel.send({
      content: `<@&${CONFIG.tiers[nt].roleId}>`,
      embeds: [note(CONFIG.theme.transfer, `🔀 نقل <@${i.user.id}> التكت من **${CONFIG.tiers[old].label}** إلى **${CONFIG.tiers[nt].label}** — بانتظار وسيط`)],
      allowedMentions: { roles: [CONFIG.tiers[nt].roleId] },
    });
    return dmAll([t.owner, ...t.others], i.channelId, '🔀 تم نقل تكتك', `نُقل التكت #${t.num} إلى ${CONFIG.tiers[nt].label}، وبانتظار وسيط جديد.`);
  }

  const uid = i.values[0];

  if (i.customId === 'add_user') {
    await i.channel.permissionOverwrites.edit(uid, { ViewChannel: true, SendMessages: true, ReadMessageHistory: true, AttachFiles: true });
    if (!t.others.includes(uid) && uid !== t.owner) t.others.push(uid);
    save();
    await i.update({ content: `✅ تمت إضافة <@${uid}>`, components: [] });
    await i.channel.send({ content: `<@${uid}>`, embeds: [note(CONFIG.theme.info, `➕ أضاف <@${i.user.id}> الشخص <@${uid}> إلى التكت`)], allowedMentions: { users: [uid] } });
    return dm(uid, i.channelId, '➕ تمت إضافتك إلى تكت وساطة', `أضافك <@${i.user.id}> إلى التكت #${t.num}.`);
  }

  if (i.customId === 'remove_user') {
    if ([t.owner, t.claimedBy, t.other].includes(uid)) return i.update({ content: '❌ ما تقدر تزيل أطراف الصفقة أو الوسيط', components: [] });
    await i.channel.permissionOverwrites.delete(uid);
    t.others = t.others.filter((x) => x !== uid); save();
    await i.update({ content: `✅ تمت إزالة <@${uid}>`, components: [] });
    return i.channel.send({ embeds: [note(CONFIG.theme.warn, `➖ أزال <@${i.user.id}> الشخص <@${uid}> من التكت`)], allowedMentions: { parse: [] } });
  }
}

/* ==========================================================================
   7) النماذج (إنشاء التكت + التقييم)
   ========================================================================== */
async function handleModal(i) {
  const [kind, arg, arg2] = i.customId.split(':');

  if (kind === 'open_modal') {
    await i.deferReply({ flags: EPH });
    const tier = CONFIG.tiers[arg];
    const items = i.fields.getTextInputValue('items');
    const details = i.fields.getTextInputValue('details') || 'لا يوجد';
    const other = await resolveMember(i.guild, i.fields.getTextInputValue('other'));
    if (!other || other.user.bot) return i.editReply('❌ ما لقيت هذا اليوزر في السيرفر، تأكد من كتابته بالضبط (اليوزر نفسه مو الاسم المستعار)');
    if (other.id === i.user.id) return i.editReply('❌ ما تقدر تفتح تكت مع نفسك');

    openCooldown.set(i.user.id, Date.now());
    db.counter += 1; const num = db.counter;
    const ch = await i.guild.channels.create({
      name: `${tier.emoji}┃ticket-${num}`, type: ChannelType.GuildText, parent: (await ensureCategory(i.guild, arg)).id,
      permissionOverwrites: [
        { id: i.guild.id, deny: [P.ViewChannel] },
        { id: i.user.id, allow: MEMBER_PERMS },
        { id: other.id, allow: MEMBER_PERMS },
        ...tierRoles(arg).filter((id) => i.guild.roles.cache.has(id)).map((id) => ({ id, allow: MEMBER_PERMS })),
        ...(i.guild.roles.cache.has(CONFIG.adminRoleId) ? [{ id: CONFIG.adminRoleId, allow: [...MEMBER_PERMS, P.ManageMessages] }] : []),
      ],
    });
    const now = Date.now();
    const t = {
      num, tier: arg, owner: i.user.id, other: other.id, others: [other.id], items, details,
      claimedBy: null, status: 'open', rated: false, createdAt: now, lastActivity: now,
    };
    db.tickets[ch.id] = t;
    const prevCount = clientCount(i.user.id);
    (db.clients ||= {})[i.user.id] = { count: prevCount + 1 }; save();

    const panel = await ch.send({
      content: `<@${i.user.id}> <@${other.id}> <@&${tier.roleId}>`,
      embeds: [ticketEmbed(t)],
      components: ticketControls(t),
      allowedMentions: { users: [i.user.id, other.id], roles: [tier.roleId] },
    });
    t.panelId = panel.id; save();

    const sent = await dm(other.id, ch.id, '🤝 تم فتح تكت وساطة معك',
      `فتح <@${i.user.id}> تكت وساطة (${tier.label}) معك.\n**السلع:** ${items}\nادخل التكت من الزر بالأسفل.`);
    await dm(i.user.id, ch.id, '✅ تم فتح تكتك', `تكت #${num} (${tier.label}) بانتظار وسيط. سنراسلك هنا عند أي تحديث.`);
    if (!sent) await ch.send(`⚠️ تعذر إرسال خاص لـ <@${other.id}> (الخاص مقفل)، نبّهه يدويًا.`);
    // مستوى العميل: رتبة تلقائية + تهنئة عند الترقية
    const lvl = await syncClientRole(i.guild, i.user.id, prevCount + 1);
    const before = clientLevelOf(prevCount);
    if (lvl && (!before || before.key !== lvl.key)) {
      dm(i.user.id, ch.id, '🎉 مستوى جديد!', `وصلت لمستوى **${lvl.name}** بعد ${prevCount + 1} تكت.`, lvl.color);
      await ch.send({ embeds: [note(lvl.color, `🎉 <@${i.user.id}> وصل لمستوى **${lvl.name}**`)], allowedMentions: { parse: [] } }).catch(() => {});
    }
    return i.editReply(`✅ تم فتح تكتك: <#${ch.id}>`);
  }

  if (kind === 'rate_modal') {
    const entry = ticketEntry(arg);
    if (!entry || entry[1].rated || i.user.id !== entry[1].owner) return i.reply({ content: '❌ غير متاح', flags: EPH });
    const [cid, t] = entry;
    const comment = i.fields.getTextInputValue('comment') || 'لا يوجد';
    t.rated = true;
    const n = Number(arg2);
    const s = getStats(t.claimedBy);
    s.count += 1; s.sum += n;
    const tags = (t.ratingTags || []).filter((x) => CONFIG.ratingTags[x]);
    tags.forEach((x) => { s.tags[x] = (s.tags[x] || 0) + 1; });
    t.rating = n; save();
    const tagText = tags.map((x) => CONFIG.ratingTags[x]).join(' · ') || '—';
    const lvl = levelOf(s);
    const RC = [0, 0xe74c3c, 0xe67e22, 0xf1c40f, 0x2ecc71, 0xf5b400];
    const mmUser = await client.users.fetch(t.claimedBy).catch(() => null);

    s.dist[n - 1] += 1; save();
    const prof = await updateProfile(t.claimedBy).catch(() => null);
    const emb = new EmbedBuilder().setColor(RC[n]).setThumbnail(mmUser ? mmUser.displayAvatarURL() : null)
      .setDescription(
        `تكت الوسيط رقم **${s.count}** للوسيط <@${t.claimedBy}> ☑️\n` +
        `- رقم التكت الأصلي : \`${t.num}\`\n` +
        `- العميل : <@${t.owner}>\n` +
        `- تقييم الوسيط : ${stars(n)} — ${CONFIG.ratings[n]}\n` +
        `- المميزات : ${tagText}\n` +
        `- السلع المتبادلة : ${t.items}\n` +
        `- تعليق إضافي من العميل : ${comment}`)
      .setFooter({ text: `${lvl.name} • المتوسط ${avgOf(s).toFixed(2)} / 5 • ${CONFIG.tiers[t.tier].label}` });

    const out = await client.channels.fetch(CONFIG.ratingChannelId);
    const profLink = prof ? [row(new ButtonBuilder().setLabel('ملف الوسيط وكل تقييماته').setStyle(ButtonStyle.Link).setURL(`https://discord.com/channels/${CONFIG.guildId}/${prof.thread.id}`))] : [];
    const rm = await out.send({ embeds: [emb], components: profLink, allowedMentions: { parse: [] } });
    if (prof) await prof.thread.send({ embeds: [emb], allowedMentions: { parse: [] } }).catch(() => {});
    t.ratingUrl = rm.url; save();
    if (CONFIG.lineImage) await out.send({ files: [CONFIG.lineImage] }).catch(() => {});
    dm(t.claimedBy, null, '⭐ وصلك تقييم جديد', `التكت #${t.num}: ${stars(n)} — ${CONFIG.ratings[n]}\nالمميزات: ${tagText}\nمستواك: ${lvl.name} • متوسطك ${avgOf(s).toFixed(2)} / 5`, RC[n]);

    // تحديث السجل الكامل بالتقييم
    const log = await client.channels.fetch(CONFIG.logChannelId).catch(() => null);
    const lm = log && t.logMsgId ? await log.messages.fetch(t.logMsgId).catch(() => null) : null;
    if (lm) {
      const e = EmbedBuilder.from(lm.embeds[0]);
      const fields = e.data.fields.map((f) => (f.name === '⭐ التقييم' ? { ...f, value: `${stars(n)} — ${CONFIG.ratings[n]}` } : f));
      fields.push({ name: '🏷️ المميزات', value: tagText, inline: true }, { name: '💬 تعليق العميل', value: comment });
      await lm.edit({ embeds: [e.setFields(fields)] });
    }
    updateLeaderboard().catch(console.error);

    const thanks = {
      embeds: [note(CONFIG.theme.claimed, '✅ شكرًا لتقييمك! تقدر تشوف تقييمك وتقييمات الوسيط في روم التقييمات.')],
      components: [row(new ButtonBuilder().setLabel('شوف تقييمك').setStyle(ButtonStyle.Link).setURL(t.ratingUrl))],
    };
    delete db.tickets[cid]; save();
    if (i.isFromMessage()) return i.update(thanks);
    return i.reply({ ...thanks, flags: EPH });
  }
}

/* ==========================================================================
   8) نظام التذكيرات التلقائي (يعمل كل دقيقة)
   ========================================================================== */
async function tick() {
  const R = CONFIG.reminders, now = Date.now();
  for (const [cid, t] of Object.entries(db.tickets)) {
    try {
      /* تكتات مقفولة: بانتظار التقييم فقط (القناة محذوفة) */
      if (t.status === 'closed') {
        const left = client.channels.cache.get(cid); // لم تُحذف (مثلًا بسبب إعادة تشغيل)
        if (left && now - t.closedAt > 5 * MIN) await left.delete().catch(() => {});
        if (t.claimedBy && !t.rated && !t.ratingReminded && now - t.closedAt > R.ratingAfterMin * MIN) {
          t.ratingReminded = true; dirty = true;
          await sendRatingPrompt(t, true);
        }
        if (t.rated || now - t.closedAt > R.ratingExpireHours * 60 * MIN) { delete db.tickets[cid]; dirty = true; }
        continue;
      }

      const ch = client.channels.cache.get(cid) || await client.channels.fetch(cid).catch((e) => (e.code === 10003 ? null : undefined));
      if (ch === null) { delete db.tickets[cid]; dirty = true; continue; }
      if (!ch) continue;

      // 1) تكت بدون وسيط
      if (!t.claimedBy && now - (t.lastUnclaimed || t.createdAt) > R.unclaimedAfterMin * MIN && (t.unclaimedCount || 0) < R.maxReminders) {
        t.unclaimedCount = (t.unclaimedCount || 0) + 1; t.lastUnclaimed = now; dirty = true;
        const roles = [CONFIG.tiers[t.tier].roleId];
        if (t.unclaimedCount >= 2) roles.push(CONFIG.adminRoleId);
        await ch.send({ content: roles.map((r) => `<@&${r}>`).join(' '), embeds: [note(CONFIG.theme.warn, `⏰ تذكير #${t.unclaimedCount}: التكت بانتظار وسيط منذ ${Math.round((now - t.createdAt) / MIN)} دقيقة`)], allowedMentions: { roles } });
        if (t.unclaimedCount === 1) await dm(t.owner, cid, '⏰ تكتك ما زال بانتظار وسيط', 'نبّهنا الوسطاء. شكرًا لصبرك.');
      }
      // 2) تكت مستلم وخامل
      if (t.claimedBy && now - t.lastActivity > R.idleAfterMin * MIN && now - (t.lastIdle || 0) > R.idleRepeatMin * MIN && (t.idleCount || 0) < R.maxReminders) {
        t.idleCount = (t.idleCount || 0) + 1; t.lastIdle = now; dirty = true;
        await dmAll(participants(t), cid, '⏰ تذكير: التكت ينتظرك', `التكت #${t.num} بلا نشاط منذ ${Math.round((now - t.lastActivity) / MIN)} دقيقة. ادخل وكمّل الصفقة.`);
      }
    } catch (e) { console.error('tick error', e); }
  }
  if (dirty) save();
}

/* ==========================================================================
   9) تشغيل البوت
   ========================================================================== */
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages] });

client.once(Events.ClientReady, async () => {
  console.log(`🔗 تم الاتصال بديسكورد: ${client.user.tag}`);
  try {
  const guild = CONFIG.guildId.startsWith('PUT_') ? client.guilds.cache.first() : await client.guilds.fetch(CONFIG.guildId);
  CONFIG.guildId = guild.id;
  // قفل على سيرفرك فقط: يخرج من أي سيرفر ثاني تلقائيًا
  for (const g of client.guilds.cache.values()) if (g.id !== CONFIG.guildId) await g.leave().catch(() => {});
  await guild.commands.set([
    new SlashCommandBuilder().setName('setup').setDescription('إرسال بانل تكتات الوسطاء').setDefaultMemberPermissions(P.Administrator),
    new SlashCommandBuilder().setName('install').setDescription('تثبيت تلقائي: ينشئ الرتب والرومات والبانل').setDefaultMemberPermissions(P.Administrator),
    new SlashCommandBuilder().setName('setrole').setDescription('تحديد الرتبة المسؤولة عن درجة')
      .setDefaultMemberPermissions(P.Administrator)
      .addStringOption((o) => o.setName('tier').setDescription('الدرجة').setRequired(true)
        .addChoices(...Object.entries(CONFIG.tiers).map(([k, t]) => ({ name: t.label, value: k })), { name: 'رتبة الإدارة', value: 'admin' }))
      .addRoleOption((o) => o.setName('role').setDescription('الرتبة').setRequired(true)),
    new SlashCommandBuilder().setName('setroom').setDescription('تحديد روم السجل الكامل / التقييمات / لوحة الأفضل')
      .setDefaultMemberPermissions(P.Administrator)
      .addStringOption((o) => o.setName('type').setDescription('نوع الروم').setRequired(true).addChoices(
        { name: 'سجل التكتات الكامل (خاص)', value: 'logChannelId' },
        { name: 'روم التقييمات (عام)', value: 'ratingChannelId' },
        { name: 'لوحة أفضل الوسطاء (خاص)', value: 'leaderboardChannelId' }))
      .addChannelOption((o) => o.setName('channel').setDescription('الروم').setRequired(true).addChannelTypes(ChannelType.GuildText)),
    new SlashCommandBuilder().setName('access').setDescription('عرض من يقدر يشوف ويستلم كل درجة').setDefaultMemberPermissions(P.Administrator),
    new SlashCommandBuilder().setName('stats').setDescription('إحصائيات الوسطاء (للإدارة)').setDefaultMemberPermissions(P.Administrator)
      .addUserOption((o) => o.setName('user').setDescription('وسيط معيّن (اتركه فارغًا للترتيب العام)')),
  ]);
  setInterval(tick, CONFIG.reminders.checkEveryMin * MIN);
  updateLeaderboard().catch(() => {});
  console.log(`✅ جاهز: ${client.user.tag}`);
  } catch (e) { console.error('❌ خطأ أثناء التجهيز (تأكد من guildId وإن البوت داخل السيرفر):', e); }
});

client.on(Events.Error, (e) => console.error('❌ client error:', e));
client.on(Events.Warn, (m) => console.warn('⚠️ warn:', m));
client.on(Events.ShardError, (e) => console.error('❌ shard error:', e));

client.on(Events.GuildCreate, (g) => { if (g.id !== CONFIG.guildId) g.leave().catch(() => {}); });

// تتبع النشاط داخل التكتات (لتذكير الخمول)
client.on(Events.MessageCreate, (m) => {
  if (m.author.bot || !m.guild) return;
  const t = db.tickets[m.channelId];
  if (!t || t.status !== 'open') return;
  t.lastActivity = Date.now(); t.idleCount = 0; dirty = true;
});

client.on(Events.InteractionCreate, async (i) => {
  if (i.guildId && i.guildId !== CONFIG.guildId) {
    console.error(`⚠️ تفاعل من سيرفر ${i.guildId} لكن guildId في CONFIG هو ${CONFIG.guildId}`);
    return i.reply({ content: '❌ هذا السيرفر غير مفعّل للبوت (تأكد من guildId)', flags: EPH }).catch(() => {});
  }
  try {
    if (i.isChatInputCommand()) {
      if (i.commandName === 'setup') return await handleSetup(i);
      if (i.commandName === 'stats') return await handleStats(i);
      if (i.commandName === 'access') return await handleAccess(i);
      if (i.commandName === 'setrole') return await handleSetRole(i);
      if (i.commandName === 'setroom') return await handleSetRoom(i);
      if (i.commandName === 'install') return await handleInstall(i);
    }
    if (i.isButton()) return await handleButton(i);
    if (i.isUserSelectMenu() || i.isStringSelectMenu()) return await handleSelect(i);
    if (i.isModalSubmit()) return await handleModal(i);
  } catch (e) {
    console.error(e);
    const msg = { content: '❌ صار خطأ، تأكد من الآيديات والصلاحيات', flags: EPH };
    if (i.deferred || i.replied) i.followUp(msg).catch(() => {});
    else i.reply(msg).catch(() => {});
  }
});

if (!CONFIG.token || CONFIG.token.startsWith('PUT_')) {
  console.error('❌ التوكن مفقود! أضف متغير TOKEN في تبويب Startup/Variables');
  process.exit(1);
}
client.on('debug', (m) => { if (!/heartbeat/i.test(m)) console.log('🐞', String(m).slice(0, 200)); });
client.on('error', (e) => console.error('❌ client error:', e));
client.on('warn', (m) => console.warn('⚠️', m));
client.on('shardError', (e) => console.error('❌ shardError:', e));
setTimeout(() => { if (!client.isReady()) console.error('⚠️ مرّت 60 ثانية والبوت ما اتصل بديسكورد (غالبًا نسخة Node قديمة أو آيبي محظور)'); }, 60000);
fetch('https://discord.com/api/v10/gateway').then((r) => console.log('🌐 فحص الشبكة: ديسكورد API رد بالحالة', r.status)).catch((e) => console.error('🌐 فحص الشبكة: ما قدر يوصل ديسكورد ->', e.message));
console.log('⏳ جاري تسجيل الدخول...');
client.login(CONFIG.token).catch((e) => {
  console.error('❌ فشل تسجيل الدخول (التوكن غلط أو انعمل Reset):', e.message);
  process.exit(1);
});
