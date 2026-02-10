import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pkg from "pg";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { GoogleGenAI } from "@google/genai";
import crypto from 'crypto';

dotenv.config();
const { Pool } = pkg;

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || "horus-secret-key-2026";

// Initialize Gemini AI
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- DATABASE CONNECTION ---
const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 5432),
  database: "new", 
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASS || "admin",
  connectionTimeoutMillis: 5000, 
});

pool.on('error', (err) => console.error('Unexpected error on idle client', err));

app.use(cors());
app.use(express.json({ limit: "5mb" }));

// --- HELPERS ---
const signToken = (payload) => jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });

const authMiddleware = (req, res, next) => {
  const h = req.headers.authorization || "";
  const m = h.match(/^Bearer\s+(.+)$/i);
  if (!m) return res.status(401).json({ error: "Missing Bearer token" });
  try {
    req.user = jwt.verify(m[1], JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};

// --- ROUTES ---

app.get("/health", async (req, res) => {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW()');
    client.release();
    res.json({ ok: true, db_time: result.rows[0].now });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

// --- AUTHENTICATION ---

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    // Check Admins table first
    let rows = (await pool.query("SELECT * FROM public.admins WHERE username = $1", [email])).rows;
    let role = 'admin';
    let user = null;

    if (rows.length > 0) {
        // Admin found (Simple password check for demo, use bcrypt in prod for admins too)
        user = rows[0];
        if (user.password !== password) return res.status(401).json({ error: "Invalid credentials" });
    } else {
        // Check Students/Users table
        rows = (await pool.query("SELECT * FROM public.users WHERE email = $1", [email])).rows;
        if (rows.length === 0) return res.status(401).json({ error: "Invalid credentials" });
        user = rows[0];
        const match = await bcrypt.compare(password, user.password_hash);
        if (!match) return res.status(401).json({ error: "Invalid credentials" });
        role = 'student';
    }

    const token = signToken({ id: user.id, role: role, email: email });
    
    // Normalize user object for frontend
    const userData = {
        id: user.id,
        email: email,
        role: role,
        full_name: user.full_name,
        score: role === 'student' ? Number(user.high_school_score || user.score || 0) : 0,
        governorate: user.governorate
    };

    return res.json({ ok: true, token, user: userData });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Login failed" });
  }
});

app.post("/api/auth/register", async (req, res) => {
  const { email, full_name, high_school_score, password, governorate, phone } = req.body;
  try {
    const hash = await bcrypt.hash(password, 10);
    const { rows } = await pool.query(
      `INSERT INTO public.users 
       (email, password_hash, role, full_name, high_school_score, governorate, phone) 
       VALUES ($1, $2, 'student', $3, $4, $5, $6) 
       RETURNING id, email, role, full_name, high_school_score as score`,
      [email.toLowerCase().trim(), hash, full_name, high_school_score || 0, governorate, phone]
    );
    res.json({ ok: true, user: rows[0] });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Registration failed. Email might exist." });
  }
});

// Password Reset Flow
app.post("/api/auth/forgot-password", async (req, res) => {
    const { email } = req.body;
    try {
        const { rows } = await pool.query("SELECT id FROM public.users WHERE email = $1", [email]);
        if (rows.length === 0) return res.json({ ok: true }); // Silent fail security

        const code = crypto.randomBytes(3).toString('hex').toUpperCase(); // 6 char code
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

        await pool.query(
            "INSERT INTO public.password_resets (email, code, expires_at) VALUES ($1, $2, $3)",
            [email, code, expiresAt]
        );

        console.log(`[MOCK EMAIL] To: ${email} | Code: ${code}`);
        res.json({ ok: true, message: "If account exists, code sent (Check Console)" });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: "Error processing request" });
    }
});

app.post("/api/auth/reset-password", async (req, res) => {
    const { email, code, newPassword } = req.body;
    try {
        const { rows } = await pool.query(
            "SELECT * FROM public.password_resets WHERE email = $1 AND code = $2 AND used = false AND expires_at > NOW()",
            [email, code]
        );
        if (rows.length === 0) return res.status(400).json({ error: "Invalid or expired code" });

        const hash = await bcrypt.hash(newPassword, 10);
        await pool.query("UPDATE public.users SET password_hash = $1 WHERE email = $2", [hash, email]);
        await pool.query("UPDATE public.password_resets SET used = true WHERE id = $1", [rows[0].id]);

        res.json({ ok: true });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: "Reset failed" });
    }
});

// --- SPATIAL DATA ENDPOINTS (Using provided schema) ---

// 1. Get Colleges with University Data (Academic Filter)
app.get("/api/colleges/filter", async (req, res) => {
    const { score } = req.query;
    try {
        // Query joins 'local_colleges' with 'data' (universities)
        // Checks min_score
        const query = `
            SELECT 
                c.fid as id,
                COALESCE(c.name_en, c.name_ar) as name,
                c.min_score,
                c.fees,
                c.study_years,
                500 as capacity, -- Mock if col missing
                u.fid as university_id,
                COALESCE(u.name_en, u.name_ar) as university_name,
                u.type as university_type,
                ST_X(ST_Transform(c.geom::geometry, 4326)) as lng,
                ST_Y(ST_Transform(c.geom::geometry, 4326)) as lat
            FROM public.local_colleges c
            JOIN public.data u ON c.university_id = u.id -- note: university table name is 'data' per prompt
            WHERE c.min_score <= $1
            ORDER BY c.min_score DESC
        `;
        const { rows } = await pool.query(query, [Number(score) || 100]);
        res.json(rows);
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: e.message });
    }
});

// 2. Macro Routing (Student -> Hub)
app.get("/api/routing/macro", async (req, res) => {
    const { lat, lng, university_id } = req.query;
    if (!lat || !lng || !university_id) return res.status(400).json({error: "Missing params"});

    try {
        // A. Find nearest Bus Hub to the University
        // Assuming we pick the closest hub to the University location
        const hubQuery = `
            SELECT h.id, h.name, ST_X(h.geom::geometry) as lng, ST_Y(h.geom::geometry) as lat
            FROM public.bus_hubs h
            CROSS JOIN public.data u
            WHERE u.id = $1
            ORDER BY h.geom <-> u.geom LIMIT 1
        `;
        const hubRes = await pool.query(hubQuery, [university_id]);
        if (hubRes.rows.length === 0) return res.json({ found: false, message: "No hub found" });
        const hub = hubRes.rows[0];

        // B. Calculate Route (Student -> Hub) using pgRouting
        const routeQuery = `
            WITH start_node AS (
                SELECT id FROM ways_vertices_pgr 
                ORDER BY the_geom <-> ST_SetSRID(ST_MakePoint($1, $2), 4326) LIMIT 1
            ),
            end_node AS (
                SELECT id FROM ways_vertices_pgr 
                ORDER BY the_geom <-> ST_SetSRID(ST_MakePoint($3, $4), 4326) LIMIT 1
            )
            SELECT 
                sum(w.cost_s) as total_time_s, 
                sum(w.length_m) as total_dist_m,
                ST_AsGeoJSON(ST_Union(w.the_geom)) as geojson
            FROM pgr_dijkstra(
                'SELECT gid as id, source, target, cost_s as cost, reverse_cost_s as reverse_cost FROM ways',
                (SELECT id FROM start_node),
                (SELECT id FROM end_node),
                true
            ) r
            JOIN ways w ON r.edge = w.gid;
        `;
        
        const routeRes = await pool.query(routeQuery, [Number(lng), Number(lat), hub.lng, hub.lat]);
        
        if (routeRes.rows.length > 0 && routeRes.rows[0].geojson) {
            return res.json({
                found: true,
                hub: hub,
                distance_m: routeRes.rows[0].total_dist_m,
                time_min: routeRes.rows[0].total_time_s / 60,
                geometry: JSON.parse(routeRes.rows[0].geojson)
            });
        }

        // Fallback: Straight line
        const dist = Math.sqrt(Math.pow(lat - hub.lat, 2) + Math.pow(lng - hub.lng, 2)) * 111000;
        res.json({
            found: true,
            hub: hub,
            fallback: true,
            distance_m: dist,
            time_min: (dist / 40000) * 60, // 40km/h
            geometry: {
                type: "LineString",
                coordinates: [[Number(lng), Number(lat)], [hub.lng, hub.lat]]
            }
        });

    } catch (e) {
        console.error("Routing Error", e);
        res.status(500).json({ error: "Routing failed" });
    }
});

// 3. Micro Services (Housing -> Services)
app.get("/api/housing/info", async (req, res) => {
    const { university_id } = req.query;
    try {
        // A. Get Student Housing for this University
        const housingQuery = `
            SELECT fid, name, ST_X(ST_Transform(geom::geometry, 4326)) as lng, ST_Y(ST_Transform(geom::geometry, 4326)) as lat
            FROM public.student_housing
            WHERE university_id = $1
            LIMIT 1
        `;
        const housingRes = await pool.query(housingQuery, [university_id]);
        
        if (housingRes.rows.length === 0) return res.json({ found: false });
        const housing = housingRes.rows[0];

        // B. Find Nearest Services (Mosque, Market, Pharmacy)
        // Using housing_services table and 'type' column
        const servicesQuery = `
            SELECT 
                fid, 
                name, 
                type, 
                ST_DistanceSphere(geom, ST_SetSRID(ST_MakePoint($1, $2), 4326)) as distance_m,
                ST_X(ST_Transform(geom::geometry, 4326)) as lng, 
                ST_Y(ST_Transform(geom::geometry, 4326)) as lat
            FROM public.housing_services
            WHERE ST_DWithin(geom::geography, ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography, 2000) -- within 2km
            ORDER BY distance_m ASC
        `;
        
        const servicesRes = await pool.query(servicesQuery, [housing.lng, housing.lat]);
        
        res.json({
            found: true,
            housing: housing,
            services: servicesRes.rows
        });

    } catch (e) {
        console.error(e);
        res.status(500).json({ error: e.message });
    }
});

// --- CHOICES & DASHBOARD ---

app.get("/api/choices", authMiddleware, async (req, res) => {
    try {
        const { rows } = await pool.query(`
            SELECT sc.*, c.name_en as college_name, u.name_en as university_name
            FROM public.student_choices sc
            LEFT JOIN public.local_colleges c ON sc.college_id = c.fid
            LEFT JOIN public.data u ON c.university_id = u.id
            WHERE student_id = $1
            ORDER BY created_at DESC
        `, [req.user.id]);
        res.json(rows);
    } catch (e) {
        res.status(500).json([]);
    }
});

app.post("/api/choices", authMiddleware, async (req, res) => {
    const { college_id, hub_id, route_data, status } = req.body;
    try {
        await pool.query(`
            INSERT INTO public.student_choices 
            (student_id, college_id, hub_id, route_distance_m, route_time_s, route_geojson, status, created_at)
            VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
        `, [
            req.user.id, 
            college_id, 
            hub_id, 
            route_data?.distance_m || 0, 
            (route_data?.time_min || 0) * 60,
            JSON.stringify(route_data?.geometry),
            status || 'saved'
        ]);
        res.json({ ok: true });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: "Failed to save" });
    }
});

app.listen(PORT, async () => {
    console.log(`Server running on port ${PORT}`);
});
