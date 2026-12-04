const { EmbedBuilder } = require('discord.js');

const SHOP_URL = 'https://rocket-league.com';

async function fetchSideswipeShop() {
  try {
    const res = await fetch(SHOP_URL, {
      headers: { 'User-Agent': 'Mozilla/5.0 (DiscordBot; SideswipeShopTracker)' },
    });
    if (!res.ok) return [];

    const html = await res.text();
    const items = [];
    const regex = /<h2[^>]*>(.*?)<\/h2>/gi;
    let match;

    while ((match = regex.exec(html)) !== null && items.length < 12) {
      const cleanName = match[1].replace(/<[^>]+>/g, '').trim();
      if (cleanName && !cleanName.toLowerCase().includes('item shop')) {
        items.push(`**${cleanName}**`);
      }
    }
    return items;
  } catch (err) {
    console.error('Failed to fetch Sideswipe shop:', err);
    return [];
  }
}

function buildShopEmbed(items) {
  const embed = new EmbedBuilder()
    .setTitle('🚗 Rocket League Sideswipe — Daily Item Shop')
    .setURL(SHOP_URL)
    .setColor(0xff8c00)
    .setTimestamp()
    .setFooter({ text: 'Data via RL Garage' });

  if (items.length > 0) {
    embed.setDescription(items.join('\n'));
  } else {
    embed.setDescription(
      `Could not parse individual items automatically.\n[View Today's Live Sideswipe Shop](${SHOP_URL})`
    );
  }

  return embed;
}

function startDailyShopLoop(client) {
  let lastPostedDate = '';

  setInterval(async () => {
    const now = new Date();
    const today = now.toISOString().slice(0, 10);

    // Posts daily at 17:05 UTC
    if (now.getUTCHours() === 17 && now.getUTCMinutes() === 5 && lastPostedDate !== today) {
      lastPostedDate = today;
      const channelId = process.env.SIDESWIPE_CHANNEL_ID;
      if (!channelId) return;

      const channel = await client.channels.fetch(channelId).catch(() => null);
      if (channel) {
        const items = await fetchSideswipeShop();
        await channel.send({ embeds: [buildShopEmbed(items)] });
      }
    }
  }, 30 * 1000); // Checks every 30 seconds
}

module.exports = { fetchSideswipeShop, buildShopEmbed, startDailyShopLoop };
