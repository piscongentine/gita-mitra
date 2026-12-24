# GitaMitra

A Bhagavad Gita study app: a page-turning book reader, verse search by meaning, a chat guide
called Mitra, read-aloud and recitation practice.

| Folder | What it is | Built with |
|---|---|---|
| `clientv/` | the website | React, Vite |
| `server/` | the API | Node, Express, MongoDB |
| `render.yaml` | deploys both to Render | |

## What you need

- [Node.js](https://nodejs.org) 22 or newer
- A MongoDB database: [MongoDB Atlas](https://www.mongodb.com/atlas) (free) or Docker on your computer
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey) (free tier).
  Reading works without it; chat, search by meaning, voice and recitation do not.

## Run it on your computer

Start a local database (skip this if you use Atlas):

```bash
docker run -d --name gitamitra-mongo -p 127.0.0.1:27017:27017 mongo:8
```

Create `server/.env`:

```
MONGO_URI=mongodb://127.0.0.1:27017/gitamitra
JWT_SECRET=any-long-random-text
GEMINI_API_KEY=your-key
PORT=5000
```

In one terminal:

```bash
cd server
npm ci
npm run seed
npm start
```

In another:

```bash
cd clientv
npm ci
npm run dev
```

Open http://localhost:5173.

## Put it online for free

The website runs as a Render **static site**, the API as a Render **web service**, and the data in
**MongoDB Atlas**.

### 1. Put the code on GitHub

If you downloaded the zip, unzip it, create an empty repository on GitHub, then in the folder:

```bash
git init -b main
git add .
git commit -m "GitaMitra"
git remote add origin https://github.com/YOUR-NAME/YOUR-REPO.git
git push -u origin main
```

### 2. Create the database

1. Sign up at MongoDB Atlas and create a **free (M0)** cluster.
2. Under **Database Access**, add a user with a strong password.
3. Under **Network Access**, add `0.0.0.0/0`, because Render's addresses change. This lets any
   address try to connect, so the password is what protects the data.
4. Press **Connect > Drivers**, copy the connection string, put your password in it and add
   `/gitamitra` before the `?`:

```
mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/gitamitra?retryWrites=true&w=majority
```

### 3. Create the services

1. Sign in to [Render](https://dashboard.render.com) and choose **New > Blueprint**.
2. Connect your repository and pick the branch that holds `render.yaml`.
3. Enter the settings it asks for:

| Setting | Service | Value |
|---|---|---|
| `MONGO_URI` | gitamitra-api | your Atlas connection string |
| `GEMINI_API_KEY` | gitamitra-api | your Gemini key |
| `VITE_API_URL` | gitamitra-web | `https://gitamitra-api.onrender.com` |

4. Press **Apply**. The first build loads all 701 verses into the database.
5. Open the `gitamitra-api` service and check its address. If it differs from the one above
   (Render adds letters when a name is taken), correct `VITE_API_URL` on `gitamitra-web`,
   then **Manual Deploy > Clear build cache & deploy**.

### 4. Updating

Commit and push. Render redeploys both services.

```bash
git push
```

## If something is wrong

| Problem | Fix |
|---|---|
| Website loads but no chapters | `VITE_API_URL` is wrong. Correct it and redeploy the website. |
| API build fails at "Seeding failed" | Check `MONGO_URI`, the password and Atlas Network Access. |
| First visit takes a long time | The free API sleeps when idle and needs a moment to wake. |
| Chat or voice says to try later | The free Gemini daily limit is used up. It resets the next day. |
| Page not found when refreshing a page | The rewrite rule in `render.yaml` is missing from the static site. |

## Before you share the site

- Check that you have the right to use `clientv/public/audio/vishwaroopa.mp3`, or delete it.
- Have the verses checked by someone who knows Sanskrit, especially chapter 2, which was read
  from page scans.
- On Gemini's free tier, Google may use what people type or record to improve its products.
  Tell your visitors.
- Free plan limits change. Check [Render](https://render.com/docs/free) and
  [Atlas](https://www.mongodb.com/pricing).

More on the chat guide and the book search: `server/KNOWLEDGE.md`.
