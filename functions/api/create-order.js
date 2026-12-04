---

### Step 3: Save the Checkout Server File (`create-order.js`)
1. Open a blank **Notepad** window.
2. Click **Copy** on the code box below and paste it into Notepad.
3. Click **File → Save As**, open **`Desktop/my-1/functions/api/`**, change *Save as type* to **All Files**, and save it as **`create-order.js`**.

```javascript
const CATALOG = {
  oil: { name: "Somayu Pain Relief Herbal Oil (100ml)", price: 299 },
  shampoo: { name: "Somayu Herbal Hair Cleanser (200ml)", price: 249 },
  mehandi: { name: "Somayu Pure Herbal Mehandi (150g)", price: 149 }
};

export async function onRequestPost(context) {
  try {
    const { items } = await context.request.json();
    let totalINR = 0;

    for (const item of items) {
      const product = CATALOG[item.id];
      if (product && item.qty > 0) {
        totalINR += product.price * item.qty;
      }
    }

    if (totalINR <= 0) {
      return new Response(JSON.stringify({ error: "Cart is empty" }), { status: 400 });
    }

    const auth = btoa(`${context.env.RAZORPAY_KEY_ID}:${context.env.RAZORPAY_KEY_SECRET}`);
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Authorization": `Basic ${auth}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        amount: totalINR * 100,
        currency: "INR",
        receipt: `somayu_${Date.now()}`
      })
    });

    const order = await response.json();
    return new Response(JSON.stringify({
      orderId: order.id,
      amount: order.amount,
      keyId: context.env.RAZORPAY_KEY_ID
    }), { headers: { "Content-Type": "application/json" } });

  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}