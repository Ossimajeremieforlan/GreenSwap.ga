
const { randomUUID } = require("crypto");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  const key = process.env.MONERAILS;

  // Protection : clé de test uniquement
  if (!key || !key.startsWith("mr_test_")) {
    return res.status(503).json({
      error: "Test API key required"
    });
  }

  const plans = {
    boost_2d: [500, "Boost 2 jours"],
    boost_7d: [1000, "Boost 7 jours"],
    boost_15d: [2000, "Boost 15 jours"],
    shop_monthly: [25000, "Abonnement boutique 1 mois"]
  };

  const { plan, reference } = req.body || {};
  const selected = plans[plan];

  if (
    !selected ||
    typeof reference !== "string" ||
    !/^[A-Za-z0-9_.:-]{1,64}$/.test(reference)
  ) {
    return res.status(400).json({
      error: "Invalid request"
    });
  }

  try {
    const response = await fetch(
      "https://api.monerails.com/v1/checkout/sessions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          "Idempotency-Key": randomUUID()
        },
        body: JSON.stringify({
          amount: selected[0],
          currency: "XAF",
          title: `GreenSwap - ${selected[1]}`,
          countries: ["GA"],
          success_url:
            "https://greenswap-gabon.vercel.app/?payment=return",
          cancel_url:
            "https://greenswap-gabon.vercel.app/?payment=cancel",
          client_reference: reference,
          metadata: {
            plan
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(502).json({
        error: "Checkout error"
      });
    }

    return res.status(201).json({
      id: data.id,
      url: data.url,
      livemode: data.livemode
    });

  } catch (error) {
    return res.status(500).json({
      error: "Connection failed"
    });
  }
};

