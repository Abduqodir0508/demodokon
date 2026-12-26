/**
 * Format numeric price into clean Uzbek soum representation.
 * Example: 480000 -> "480 000 so'm"
 */
export function formatUZS(amount) {
  const num = Number(amount) || 0;
  return `${num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so'm`;
}

/**
 * Generate a clean human-friendly Order ID.
 * Example: DD-4821
 */
export function generateOrderId() {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `DD-${rand}`;
}

/**
 * Build the exact Telegram admin message preview text.
 */
export function formatOrderMessage(order) {
  const itemsText = (order.items || [])
    .map((item, idx) => {
      const lineTotal = formatUZS(item.price * item.qty);
      return `${idx + 1}. ${item.name}\n   • O'lcham: ${item.size} | Rang: ${item.color}\n   • Soni: ${item.qty} dona — ${lineTotal}`;
    })
    .join('\n');

  const sourceLabel = order.source === 'telegram_webapp' ? 'Telegram Mini App' : 'Veb-sayt';

  return [
    `🛍 YANGI BUYURTMA — #${order.orderId}`,
    `━━━━━━━━━━━━━━━━━━`,
    `👤 Mijoz: ${order.customer.name}`,
    `📞 Telefon: ${order.customer.phone}`,
    `📍 Shahar: ${order.customer.city}`,
    `🌐 Manba: ${sourceLabel}`,
    ``,
    `📦 Mahsulotlar:`,
    itemsText,
    `━━━━━━━━━━━━━━━━━━`,
    `💰 Jami: ${formatUZS(order.total)}`,
  ].join('\n');
}
