# Calvin Andrean Portfolio - Full Stack Ecosystem

A comprehensive portfolio ecosystem showcasing a variety of high-performance applications, from job tracking to advanced web scraping and OCR intelligence. This project serves as a central hub for multiple services deployed under the `calvinandrean.web.id` domain.

## 🚀 Live Ecosystem
The following services are managed within this repository and infrastructure:

- **Portfolio Site**: [calvinandrean.web.id](https://calvinandrean.web.id)
- **Scrape API**: [scrape.calvinandrean.web.id](https://scrape.calvinandrean.web.id)
- **Wedding YC**: [yc.calvinandrean.web.id](https://yc.calvinandrean.web.id)
- **Retrack**: [retrack.calvinandrean.web.id](https://retrack.calvinandrean.web.id)
- **OCRY**: [ocry.calvinandrean.web.id](https://ocry.calvinandrean.web.id)

## 📁 Project Structure
- **/frontend**: Next.js 14 Portfolio landing page.
- **/backend**: Python/FastAPI infrastructure services.
- **/infrastructure**: Docker Compose and Nginx configurations for all subdomains.
- **/docs**: Technical documentation and architecture maps.

## 🔑 Demo Credentials
For testing purposes, the following primary account is used across the ecosystem:
- **Email**: `calvinandrean456@gmail.com`
- **Password**: `[Your Account Password]`
- **Alternative**: Many services support Google OAuth login.

## 🛠️ Global Tech Stack
- **Frontend**: Next.js, React, Tailwind CSS, Framer Motion.
- **Backend**: Python (FastAPI), Node.js (Express), Go.
- **Database**: PostgreSQL (multi-schema), Redis.
- **DevOps**: Docker, Nginx, Certbot (SSL), GitHub Actions.

## 🚀 Infrastructure Management
The entire ecosystem is containerized. To manage the core portfolio services:

```bash
cd infrastructure
docker compose up -d
```

To reload Nginx configurations:
```bash
docker exec calvin-nginx nginx -s reload
```

---
*Maintained by Calvin Andrean*
