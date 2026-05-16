def init_db(db):
    cursor = db.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS metrics (
            id          SERIAL PRIMARY KEY,
            cpu         FLOAT NOT NULL,
            memory      FLOAT NOT NULL,
            disk        FLOAT NOT NULL,
            timestamp   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS logs (
            id          SERIAL PRIMARY KEY,
            service     VARCHAR(50) NOT NULL,
            level       VARCHAR(20) NOT NULL,
            message     TEXT NOT NULL,
            timestamp   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    db.commit()
    cursor.close()
