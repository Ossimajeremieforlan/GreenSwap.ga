
module.exports = async (req, res) => {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const key = process.env.MONERAIL_KEY;

  if (!key) {
    return res.status(500).json({ error: "MONERAIL_KEY missing" });
  }

  try {
    const response = await fetch(
      "https://api.monerails.com/v1/balance",
      {
        headers: {
          Authorization: `Bearer ${key}`
        }
      }
    );

    const data = await response.json();

    return res.status(response.status).json(data);
  } catch (error) {
    return res.status(500).json({
      error: "Monerails connection failed"
    });
  }
};
