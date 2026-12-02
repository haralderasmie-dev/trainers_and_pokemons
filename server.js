import express from "express"
import pool from "./db.js"

const app = express();
const port = 3004;

app.use(express.static("public"));
app.use(express.json());

app.get("/api/trainers", async(req, res) => {
    try {
    const result = await pool.query(`SELECT t.id, t.name, t.age, t.gender, p.name AS pokemon, ty.category
FROM trainers t
JOIN trainer_pokemons tp 
ON t.id = tp.trainer_id
JOIN pokemons p 
ON tp.pokemon_id = p.id
JOIN types ty 
ON p.type_id = ty.id`);
res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: "Kunde inte hämta trainers."})
    }
});

app.get("/api/types", async(req, res) => {

    try {
        const result = await pool.query("SELECT id, category FROM types ORDER BY id");
        res.json(result.rows)
    } catch (error) {
        console.log(error.message);
        res.status(500).json({error: "Kunde inte hämta types"});        
    }
});


app.post("/api/trainers/add", async(req, res) => {

try {
    const type = await pool.query(
        `SELECT id FROM types WHERE category = $1`,
        [req.body.category]
    );
    if (type.rows.length === 0) {
        return res.status(404).json({error: "Typen finns inte"})
    }
    const trainer = await pool.query(
        `INSERT INTO trainers
        (name, age, gender)
        VALUES ($1, $2, $3)
        RETURNING *`,
        [req.body.name, req.body.age, req.body.gender]
    );

    const pokemon = await pool.query(
        `INSERT INTO pokemons
        (name, type_id)
        VALUES ($1, $2)
        RETURNING *`,
        [req.body.pokemon, type.rows[0].id]
    );

    await pool.query(
        `INSERT INTO trainer_pokemons
        (trainer_id, pokemon_id)
        VALUES ($1, $2)`,
        [trainer.rows[0].id, pokemon.rows[0].id]
    )

    res.status(201).json(trainer.rows[0]);

} catch (error) {
    console.log(error.message);
    res.status(400).json({error: "Kunde inte spara trainer."});    
    }
});


app.patch("/api/trainers/:id/update", async(req, res) => {
   try { 
    const result = await pool.query(
        `UPDATE trainers
        SET age = $2
        WHERE id = $1
        RETURNING *`,
        [req.params.id, req.body.age]
    )
    if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Trainer finns inte.'})
    }
    res.json(result.rows[0])

} catch (error) {
    console.log(error.message);
    res.status(400).json({ error: 'Kunde inte ändra åldern.'})
    }
});

app.delete('/api/trainers/:id', async (req, res) => {
    try {
        const pokemons = await pool.query(
            `SELECT pokemon_id FROM trainer_pokemons WHERE trainer_id = $1`,
            [req.params.id]
        );
        
        await pool.query(
            `DELETE FROM trainer_pokemons 
            WHERE trainer_id = $1`,
            [req.params.id]
        );

        for (const row of pokemons.rows) {
            await pool.query(
            `DELETE FROM pokemons WHERE id = $1`,
            [row.pokemon_id]
            );
        }

        const result = await pool.query(
            `DELETE FROM trainers WHERE id = $1 RETURNING *`,
            [req.params.id]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Trainer doesnt exists"});
        }

        res.json(result.rows[0])

    } catch (error) {
        console.log(error.message);
        res.status(400).json({ error : "Cant delete trainer."})
    
    }
});


app.listen(port, () => {
    console.log("Servern körs på localhost:3004...")
});
