import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs/promises";
import Stripe from "stripe";
import cors from "cors";
import bodyParser from "body-parser";

const DB_FILE = path.join(process.cwd(), "db.json");

async function readDb() {
  try {
    const data = await fs.readFile(DB_FILE, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    return { users: [], products: [], orders: [] };
  }
}

async function writeDb(data: any) {
  await fs.writeFile(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize Stripe lazily
  let stripe: Stripe | null = null;
  const getStripe = () => {
    if (!stripe) {
      const key = process.env.STRIPE_SECRET_KEY;
      if (!key) {
        console.warn("STRIPE_SECRET_KEY is not set. Payments will not work.");
        return null;
      }
      stripe = new Stripe(key);
    }
    return stripe;
  };

  app.use(cors());
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // JSON Database Endpoints
  app.get("/api/db", async (req, res) => {
    const db = await readDb();
    res.json(db);
  });

  app.post("/api/db", async (req, res) => {
    const db = req.body;
    await writeDb(db);
    res.json({ status: "ok" });
  });

  app.post("/api/db/collection/:name", async (req, res) => {
    const { name } = req.params;
    const data = req.body;
    const db = await readDb();
    db[name] = data;
    await writeDb(db);
    res.json({ status: "ok" });
  });

  // API Routes
  app.post("/api/create-checkout-session", async (req, res) => {
    const { items, paymentMethod, deliveryDetails } = req.body;
    const stripeClient = getStripe();
    const appUrl = process.env.APP_URL || req.headers.origin || "http://localhost:3000";

    console.log("Creating checkout session for items:", items.length);
    console.log("Payment Method:", paymentMethod);
    console.log("App URL for redirect:", appUrl);

    // DEMO MODE: If Stripe is not configured or key is 'mock', return a simulated success URL
    if (!stripeClient || !process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY === 'mock' || process.env.STRIPE_SECRET_KEY === 'sk_test_teju') {
      console.log("Using Stripe Demo Mode (Simulated Checkout)");
      const successUrl = `${appUrl}/?success=true&demo=true`;
      console.log("Redirecting to:", successUrl);
      return res.json({ 
        id: "mock_session_" + Date.now(), 
        url: successUrl 
      });
    }

    try {
      const appUrl = process.env.APP_URL || req.headers.origin || "http://localhost:3000";
      // In a real Farmer Market, we would use Stripe Connect to split payments.
      // For this demo, we'll create a standard session and simulate the "Farmer Payout" logic.
      const session = await (stripeClient.checkout.sessions.create as any)({
        automatic_payment_methods: {
          enabled: true,
        },
        line_items: items.map((item: any) => ({
          price_data: {
            currency: "inr",
            product_data: {
              name: item.name,
              description: `Sold by ${item.farmerName}`,
              // Only include image if it's a real URL, not a data URL (base64)
              images: item.imageUrl.startsWith('http') ? [item.imageUrl] : [],
            },
            unit_amount: Math.round(item.pricePerKg * 100), // Stripe expects cents
          },
          quantity: item.quantity,
        })),
        mode: "payment",
        success_url: `${appUrl}/?success=true`,
        cancel_url: `${appUrl}/?canceled=true`,
        // metadata can store farmer info for payout processing via webhooks
        metadata: {
          farmer_payouts: JSON.stringify(items.map((item: any) => ({
            farmerId: item.farmerId,
            amount: Math.round(item.pricePerKg * item.quantity * 0.9 * 100) / 100, // 90% to farmer, 10% platform fee
          })))
        }
      });

      res.json({ id: session.id, url: session.url });
    } catch (error: any) {
      console.error("Stripe Checkout Error:", error);
      
      // Handle specific Stripe error types
      if (error.type) {
        switch (error.type) {
          case 'StripeCardError':
            // A declined card, expired card, etc.
            return res.status(400).json({ 
              error: `Card Error: ${error.message}. Please check your card details or use a different payment method.` 
            });
          case 'StripeRateLimitError':
            return res.status(429).json({ 
              error: "Too many requests. Please try again in a few moments." 
            });
          case 'StripeInvalidRequestError':
            return res.status(400).json({ 
              error: "Invalid request to the payment provider. Please contact support if this persists." 
            });
          case 'StripeAuthenticationError':
            const currentKey = process.env.STRIPE_SECRET_KEY || "not set";
            const maskedKey = currentKey.length > 8 
              ? `${currentKey.substring(0, 7)}...${currentKey.substring(currentKey.length - 4)}`
              : currentKey;
            return res.status(401).json({ 
              error: `Payment Configuration Error: Invalid Stripe API Key. Please update your 'STRIPE_SECRET_KEY' in the Secrets panel.` 
            });
          case 'StripeConnectionError':
            return res.status(502).json({ 
              error: "Network error connecting to the payment provider. Please try again." 
            });
          case 'StripeIdempotencyError':
            return res.status(400).json({ 
              error: "Duplicate request detected. Please refresh and try again." 
            });
        }
      }

      res.status(500).json({ error: error.message || "An unexpected error occurred during checkout. Please try again." });
    }
  });

  // Generic error handler for API routes
  app.use("/api", (err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error("API Error:", err);
    res.status(err.status || 500).json({
      error: err.message || "Internal Server Error",
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
