CREATE TABLE reactions (
 card_id TEXT NOT NULL,
 visitor TEXT NOT NULL,
 emoji INTEGER NOT NULL CHECK (emoji BETWEEN 0 AND 4),
 nickname TEXT NOT NULL CHECK(length(nickname) <= 30),
 PRIMARY KEY (card_id, visitor)
);
