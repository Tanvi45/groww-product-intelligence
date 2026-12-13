# Groww Product Intelligence

AI-powered product intelligence dashboard for analysing customer reviews of the Groww app. The project combines a Next.js dashboard with an n8n workflow for review analysis, human approval, and report preparation.

## 1. How to Run

### Prerequisites

- Node.js and npm
- Access to the project's configured n8n workflows and connected services if you want to run a fresh review analysis.
- The environment variables used by the app, as documented in `.env.example`.

### Run locally

1. Clone the repository and open the project root (the folder containing `package.json`).
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create `.env.local` in the project root and add the required values from `.env.example`. Keep secrets out of GitHub.
4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000).

### Production build

```bash
npm run build
npm start
```

The dashboard can be deployed through the GitHub repository connected to Vercel. Configure the same required environment variables in the Vercel project settings.

## 2. Where Human Approval Happens (n8n)

The current workflow uses an **n8n Wait node with an approval form**, not a separate MCP approval server or MCP approval node.

- The workflow pauses at the form titled **“Approve Groww Product Intelligence Report.”**
- The reviewer checks the generated product intelligence report and submits an approval decision.
- A following **If** node checks the decision.
- Only the approved path proceeds to create/update the Google Docs report and create a Gmail draft.
- The workflow creates a Gmail draft; it does not automatically send the email.

This is the human-in-the-loop checkpoint before deliverables are prepared.

## 3. Fee Issue Identified from Reviews

The recurring fee-related signal was **confusion about fee transparency and unexpected deductions**. Reviews mentioned concerns about brokerage and other charges, including DP charges, transfer or withdrawal-related fees, auto square-off charges, and SIP-related penalties.

The central product opportunity is to make charges easier to understand before and after transactions through a clear, itemised explanation of applicable fees and deductions.

These are customer-reported concerns identified in reviews; they should be treated as signals for investigation, not as independently verified billing errors.
