// server/db/migrate.js
// Run with: node db/migrate.js
// Creates all PostgreSQL tables for BDAdmission

const db = require('./index');

async function migrate() {
  try {
    await db.query(`

      -- ── Universities ────────────────────────────────────
      CREATE TABLE IF NOT EXISTS universities (
        id           SERIAL PRIMARY KEY,
        name         VARCHAR(255) NOT NULL,
        short_name   VARCHAR(50),
        type         VARCHAR(50) CHECK (type IN ('public', 'private', 'international')),
        location     VARCHAR(255),
        website      VARCHAR(255),
        logo_url     VARCHAR(255),
        description  TEXT,
        seats        VARCHAR(50),
        deadline     DATE,
        category     VARCHAR(50) DEFAULT 'public',
        units        JSONB,
        info         JSONB,
        created_at   TIMESTAMP DEFAULT NOW(),
        updated_at   TIMESTAMP DEFAULT NOW()
      );

      -- ── Notices ─────────────────────────────────────────
      CREATE TABLE IF NOT EXISTS notices (
        id             SERIAL PRIMARY KEY,
        title          VARCHAR(500) NOT NULL,
        body           TEXT,
        category       VARCHAR(100),
        university_id  INT REFERENCES universities(id) ON DELETE SET NULL,
        deadline       DATE,
        published_at   TIMESTAMP DEFAULT NOW(),
        is_active      BOOLEAN DEFAULT TRUE,
        created_at     TIMESTAMP DEFAULT NOW()
      );

      -- ── Admission Windows ────────────────────────────────
      CREATE TABLE IF NOT EXISTS admission_windows (
        id             SERIAL PRIMARY KEY,
        university_id  INT REFERENCES universities(id) ON DELETE CASCADE,
        session        VARCHAR(50),
        open_date      DATE,
        close_date     DATE,
        exam_date      DATE,
        result_date    DATE,
        apply_url      VARCHAR(255),
        created_at     TIMESTAMP DEFAULT NOW()
      );

      -- ── Career ──────────────────────────────────────────
      CREATE TABLE IF NOT EXISTS careers (
        id          SERIAL PRIMARY KEY,
        title       VARCHAR(255) NOT NULL,
        department  VARCHAR(255),
        description TEXT,
        outlook     TEXT,
        avg_salary  VARCHAR(100),
        created_at  TIMESTAMP DEFAULT NOW()
      );

      -- ── Question Bank ────────────────────────────────────
      CREATE TABLE IF NOT EXISTS questions (
        id           SERIAL PRIMARY KEY,
        subject      VARCHAR(100),
        topic        VARCHAR(255),
        question     TEXT NOT NULL,
        option_a     VARCHAR(500),
        option_b     VARCHAR(500),
        option_c     VARCHAR(500),
        option_d     VARCHAR(500),
        answer       CHAR(1) CHECK (answer IN ('A','B','C','D')),
        explanation  TEXT,
        year         INT,
        source       VARCHAR(255),
        created_at   TIMESTAMP DEFAULT NOW()
      );

      -- ── Users ───────────────────────────────────────────
      CREATE TABLE IF NOT EXISTS users (
        id           SERIAL PRIMARY KEY,
        name         VARCHAR(255),
        email        VARCHAR(255) UNIQUE,
        phone        VARCHAR(20)  UNIQUE,
        password     VARCHAR(255),
        role         VARCHAR(50) DEFAULT 'student' CHECK (role IN ('student','admin')),
        created_at   TIMESTAMP DEFAULT NOW()
      );

      -- ── OTP Codes ────────────────────────────────────────
      CREATE TABLE IF NOT EXISTS otp_codes (
        phone       VARCHAR(20) PRIMARY KEY,
        otp         VARCHAR(6)  NOT NULL,
        expires_at  TIMESTAMP   NOT NULL,
        created_at  TIMESTAMP   DEFAULT NOW()
      );

      -- ── Applications ─────────────────────────────────────
      CREATE TABLE IF NOT EXISTS applications (
        id              SERIAL PRIMARY KEY,
        user_id         INT REFERENCES users(id) ON DELETE CASCADE,
        university_id   INT REFERENCES universities(id) ON DELETE SET NULL,
        university_name VARCHAR(255),
        unit            VARCHAR(100),
        session         VARCHAR(50),
        status          VARCHAR(50) DEFAULT 'pending',
        ssc_roll        VARCHAR(50),
        ssc_reg         VARCHAR(50),
        ssc_year        VARCHAR(10),
        ssc_board       VARCHAR(100),
        ssc_gpa         DECIMAL(4,2),
        hsc_roll        VARCHAR(50),
        hsc_reg         VARCHAR(50),
        hsc_year        VARCHAR(10),
        hsc_board       VARCHAR(100),
        hsc_gpa         DECIMAL(4,2),
        full_name       VARCHAR(255),
        full_name_en    VARCHAR(255),
        father_name     VARCHAR(255),
        mother_name     VARCHAR(255),
        guardian_name   VARCHAR(255),
        guardian_phone  VARCHAR(20),
        guardian_income DECIMAL(12,2),
        guardian_relation VARCHAR(100),
        guardian_job    VARCHAR(100),
        dob             DATE,
        gender          VARCHAR(20),
        address         TEXT,
        postal_code     VARCHAR(20),
        id_type         VARCHAR(50),
        id_number       VARCHAR(100),
        photo_url       VARCHAR(500),
        docs            JSONB,
        created_at      TIMESTAMP DEFAULT NOW()
      );

      -- ── Consultancy Requests (Career Form) ─────────────
      CREATE TABLE IF NOT EXISTS consultancy_requests (
        id         SERIAL PRIMARY KEY,
        name       VARCHAR(255) NOT NULL,
        phone      VARCHAR(20)  NOT NULL,
        email      VARCHAR(255),
        gpa        VARCHAR(10),
        interests  JSONB,
        message    TEXT,
        status     VARCHAR(50) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT NOW()
      );

      -- ── Apply Requests ───────────────────────────────
      CREATE TABLE IF NOT EXISTS apply_requests (
        id              SERIAL PRIMARY KEY,
        user_id         INT REFERENCES users(id) ON DELETE CASCADE,
        university_id   INT,
        university_name VARCHAR(255),
        short_name      VARCHAR(50),
        category        VARCHAR(50),
        tracking_id     VARCHAR(50) UNIQUE NOT NULL,
        status          VARCHAR(50) DEFAULT 'pending',
        student_name    VARCHAR(255),
        ssc_gpa         DECIMAL(4,2),
        hsc_gpa         DECIMAL(4,2),
        admin_note      TEXT,
        created_at      TIMESTAMP DEFAULT NOW(),
        updated_at      TIMESTAMP DEFAULT NOW()
      );

      -- ── Alert Subscribers ────────────────────────────
      CREATE TABLE IF NOT EXISTS alert_subscribers (
        id         SERIAL PRIMARY KEY,
        name       VARCHAR(255),
        phone      VARCHAR(20) UNIQUE NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );

    `);

    console.log('✅ All tables created successfully');
    process.exit(0);
  } catch (err) {
    console.error('❌ Migration failed:', err);
    process.exit(1);
  }
}

migrate();
