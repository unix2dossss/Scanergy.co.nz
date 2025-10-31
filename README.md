<div align="center">

<img src="./Scanergy/public/svgicon.svg" width="110" alt="Scanergy Logo" style="margin-bottom: -35px" />


# **Scanergy**
### *AI-powered Appliance Label Scanner for Smarter Energy Insights*
</br>

[![Built with Next.js](https://img.shields.io/badge/Built_with-Next.js-000000?style=for-the-badge&logo=nextdotjs)](https://nextjs.org/)&nbsp;&nbsp;[![Supabase](https://img.shields.io/badge/Database-Supabase-3FCF8E?style=for-the-badge&logo=supabase)](https://supabase.com/)&nbsp;&nbsp;[![AWS Amplify](https://img.shields.io/badge/Deployed_on-AWS_Amplify-F89100?style=for-the-badge&logo=amazonaws)](https://aws.amazon.com/amplify/)


<p align="center">
  <a href="https://www.youtube.com/watch?v=YXEXRhGeOTI" target="_blank" rel="noopener noreferrer">
    <img src="./Scanergy/public/readmetn.png" alt="Main Menu">
  </a>
</p>

</div>

> “**Scanergy** helps solar customers and technicians instantly extract and verify energy label data from appliances using AI-powered OCR. It simplifies the process of identifying volts, amps, and wattage for off-grid solar setups.”

---

## 🌐 **Project Links**

- 🚀 **Live Deployment:** [https://scanergy.co.nz/](https://scanergy.co.nz/)
- 📋 **Project Management:** [Team 24 Github Projects Board](https://github.com/orgs/uoa-compsci399-s2-2025/projects/26) 
- 📖 **Documentation Wiki:** [View Notion Notebook Here](https://www.notion.so/27776ef8bb9e80b5b5d5e9aa82ac523c?v=27976ef8bb9e80a5b512000c0df0e31e)

---

## 💡 **About the Project**

Scanergy is a **Progressive Web App (PWA)** that scans appliance energy labels using **OpenAI Vision**, extracts structured data such as voltage, amperage, and wattage, and stores them securely in a **Supabase** database.  

It’s designed for [**LuxSolar**](https://www.luxsolar.co.nz/), a New Zealand solar energy company, to reduce repetitive customer queries and simplify device compatibility checks for off-grid solar systems.

> Click on each dropdown below to explore the detailed **workflows** for different parts of the Scanergy system.


<details>
<summary>Authentication Workflow</summary>

<p float="left">
  <img src="/Scanergy/public/auth-workflow.png" />
</p>

</details>

<details>
<summary>Image Capture Workflow</summary>

<p float="left">
  <img src="/Scanergy/public/image-capture-workflow.png" />
</p>

</details>

<details>
<summary>Image Submission and Display Workflow</summary>

<p float="left">
  <img src="/Scanergy/public/image-submission-workflow.png" />
</p>

</details>

<details>
<summary>Additional Features and Pages</summary>

<p float="left">
  <img src="/Scanergy/public/additional-workflow.png" />
</p>

</details>


---

## 🧠 **Our Tech Stack**

| Layer | Technology | Description |
|-------|-------------|-------------|
| **Frontend** | [Next.js 15](https://nextjs.org) + [TypeScript](https://www.typescriptlang.org/) | Fast, scalable React-based framework |
| **Styling** | [TailwindCSS 4](https://tailwindcss.com/) + [shadcn/ui 2.10](https://ui.shadcn.com/) | Minimal, responsive UI components |
| **Backend / Auth / DB** | [Supabase 2.56](https://supabase.com/) (Postgres, Auth, Storage) | Secure RLS-based storage for users and appliances |
| **AI Extraction** | [OpenAI Vision API](https://platform.openai.com/) | Extracts structured text data from appliance labels |
| **Hosting & CI/CD** | [AWS Amplify](https://aws.amazon.com/amplify/) | Deployed with Amplify’s CI/CD pipeline (YAML build config) |
| **Testing** | [Jest Testing](https://jestjs.io/) | Unit and integration testing for extraction accuracy |
| **PWA Features** | [next-pwa 5.6](https://github.com/shadowwalker/next-pwa) | Enables offline mode & home screen installation |

---

## ⚙️ **Setup & Installation**

### 🧩 Prerequisites
Ensure you have:
- Node.js v20+
- pnpm
- Supabase project (with `.env` keys)
- OpenAI API key

### 🪜 Installation Steps
```bash
# 1️. Clone the repository
git clone https://github.com/unix2dossss/scanergy.git
cd scanergy

# 2️. Install dependencies
pnpm install

# 3️. Setup environment variables
cp .env.example .env.local
# Fill in SUPABASE_URL, SUPABASE_ANON_KEY, OPENAI_API_KEY, etc.

# 4️. Run locally
pnpm dev

# 5️. Build for production
pnpm build
pnpm start
```

---
## 🔮 **Future Plans**

Scanergy is designed with scalability and innovation in mind, here’s what the future holds.

##### 🛰️ **1. Offline AI Inference**
Enable offline scan processing so users in remote or rural locations can extract label data without internet access.  

##### 🌏 **2. Multilingual Support**
Expand Scanergy’s reach by introducing multi-language interfaces and AI models trained on international appliance labels.  

##### 📊 **3. Predictive Analytics & Insights**
Evolve Scanergy into an intelligent energy analytics platform.  
Future dashboards will visualize appliance performance, solar panel efficiency, and usage trends. This will providing meaningful insights that help optimize energy consumption.

##### 🔐 **4. Enhanced Security**
Introduce Two-Factor Authentication (2FA) as an optional security feature to safeguard sensitive data.  

---

<div align="center">

💡 *Scanergy’s roadmap focuses on intelligence, inclusivity, and reliability. Paving the way to become the go-to AI platform for sustainable energy tracking.*

</div>

---

## 🙏 **Acknowledgements**

Scanergy was made possible through the support, tools, and inspiration provided by these incredible platforms and people:

##### 🧠 **OpenAI**: Vision API powering the OCR and intelligent label extraction.

##### ☁️ **Supabase**: Backend-as-a-Service for authentication, database, and secure storage.

##### 🧰 **AWS Amplify**: Hosting and CI/CD pipeline for seamless deployment and updates.

##### 🎨 **shadcn/ui**: Minimal and elegant component library used for Scanergy’s clean interface.

---

### 📘 **Tutorials & References**
- [Next.js PWA Guide](https://nextjs.org/docs/advanced-features/progressive-web-app)  
- [Supabase Auth + Storage Setup](https://supabase.com/docs/guides)  
- [OpenAI Vision Prompt Engineering](https://platform.openai.com/docs/guides/vision)

---

##### 👩‍🏫 **LuxSolar Team**
For providing real-world feedback, testing sessions, and domain expertise in solar energy systems.

##### 👥 **University of Auckland**
For facilitating the **COMPSCI 399 Capstone 2025**, providing mentorship, and supporting innovation through industry collaboration.

---

<div align="center">

🌱 *Klip VI thanks everyone who contributed to the growth of Scanergy - from concept to deployment.*  

</div>
