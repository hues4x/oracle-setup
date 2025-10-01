CREATE TABLE switchboxes (
  id SERIAL PRIMARY KEY,
  contract_address TEXT NOT NULL,
  owner_address TEXT NOT NULL,
  last_ping BIGINT DEFAULT EXTRACT(EPOCH FROM NOW()),
  inactivity_threshold BIGINT NOT NULL,
  last_nonce BIGINT DEFAULT 0
);

CREATE INDEX idx_switchboxes_last_ping ON switchboxes(last_ping);
CREATE INDEX idx_switchboxes_owner ON switchboxes(owner_address);