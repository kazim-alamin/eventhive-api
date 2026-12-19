CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL CHECK (char_length(btrim(name)) > 0),
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'attendee' CHECK (role IN ('attendee', 'organizer')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS events (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title            VARCHAR(200)  NOT NULL CHECK (char_length(btrim(title)) > 0),
  description      TEXT          NOT NULL CHECK (char_length(btrim(description)) > 0),
  category         VARCHAR(50)   NOT NULL CHECK (char_length(btrim(category)) > 0),
  date             TIMESTAMPTZ   NOT NULL,
  location         VARCHAR(255)  NOT NULL CHECK (char_length(btrim(location)) > 0),
  total_seats      INTEGER       NOT NULL CHECK (total_seats > 0),
  available_seats  INTEGER       NOT NULL CHECK (available_seats >= 0),
  price            NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  organizer_id     UUID          NOT NULL REFERENCES users(id),
  created_at       TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  CONSTRAINT events_available_lte_total CHECK (available_seats <= total_seats)
);

CREATE TABLE IF NOT EXISTS bookings (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id        UUID          NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  attendee_id     UUID          NOT NULL REFERENCES users(id),
  tickets_booked  INTEGER       NOT NULL CHECK (tickets_booked > 0),
  total_price     NUMERIC(16,2) NOT NULL CHECK (total_price >= 0),
  status          VARCHAR(20)   NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
  created_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);
