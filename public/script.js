const getTrainers = async() => {
    const response = await fetch("/api/trainers");
    const data = await response.json();
    return data
};

const createCard = (trainer) => {
    const card = document.createElement("article");
    card.className = "trainer_Card";

    const name = document.createElement("h2");
    name.textContent = trainer.name;

    const age = document.createElement("p");
    age.textContent = trainer.age + " years old"

    const updateAge = document.createElement("input")
    updateAge.placeholder = "Update age";
    updateAge.type = "number";

    const updateButton = document.createElement("button")
    updateButton.textContent = "Update age"
    updateButton.addEventListener("click", () => {
        updateTrainerAge(trainer.id, updateAge.value)

    });

    const gender = document.createElement("p")
    gender.textContent = trainer.gender;

    const pokemon = document.createElement("p");
    pokemon.textContent = trainer.pokemon

    const type = document.createElement("p");
    type.textContent = trainer.category

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener('click', () => {
        deleteTrainer(trainer.id)
    })

    card.append(name, age, updateAge, updateButton, gender, pokemon, type, deleteBtn)

    return card;
}


const showTrainers = async() => {
    const trainersElement = document.querySelector("#trainers");
    try {
        const trainers = await getTrainers()

        const list = trainers.map(createCard);
        trainersElement.textContent = "";

        trainersElement.append(...list)

    } catch (error) {
        console.log(error.message)
    }
}

const getTypes = async() => {
    const response = await fetch("/api/types");
    const data = await response.json();

    return data;
}

const createTypes = (type) => {
    const option = document.createElement("option")
    option.value = type.category;
    option.textContent = type.category;
    return option;
}

const showTypes = async() => {
    const select = document.querySelector("#types")
    try {
        const data = await getTypes()

        const list = data.map(createTypes)
        select.append(...list)
    } catch (error) {
        console.log(error.message)
    }
}

//----------------------------------------------

const form = document.querySelector("#addTrainer");
const message = document.querySelector("#message");

form.addEventListener("submit", async(event) => {
    event.preventDefault();
    try {
        const trainer = {
            name: document.querySelector("#name").value,
            age: Number(document.querySelector("#age").value),
            gender: document.querySelector("#gender").value,
            pokemon: document.querySelector("#pokemon").value,
            category: document.querySelector("#types").value,
        }

        const response = await fetch("/api/trainers/add", {
            method: "POST",
            headers: {"Content-Type" : "application/json"},
            body: JSON.stringify(trainer),
        });

        const data = await response.json()

        if (response.ok) {
            message.textContent = data.name + " has been added."
            form.reset()
            showTrainers();
        } else  {
            message.textContent = data.error;
        }

    } catch (error) {
        console.log(error.message);
    }
})

const deleteTrainer = async (id) => {
    const response = await fetch('/api/trainers/'+id ,{
        method: 'DELETE'
    });
    const data = await response.json();

    if (response.ok) {
        message.textContent = data.name + ' has been deleted.';
        showTrainers();
    } else {
        message.textContent = data.error
    }
};

const updateTrainerAge = async(id, age) => {
    const response = await fetch("/api/trainers/"+id+"/update", {
        method: "PATCH",
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({age: Number(age)})
    })
    const data = await response.json()

    if (response.ok) {
        message.textContent = `Updated age for ${data.name} is ${age} years.`
        showTrainers();
    } else {
        message.textContent = data.error;
    }
};


showTypes();
showTrainers();




/*
const createTrainers = (trainers) => {
    const trainer = document.createElement("article")
    trainer.className = "trainer_Card";
    
    const name = document.createElement("a")
    name.textContent = trainers.name

    const age = document.createElement("a")
    age.textContent = trainers.age

    const gender = document.createElement("a")
    gender.textContent = trainers.gender

    const pokemon = document.createElement("a")
    pokemon.textContent = trainers.pokemon

    const category = document.createElement("a")
    category.textContent = trainers.category

    trainer.append(name, " ", age, " ", gender, " ", pokemon, " = ", category)

    return trainer
} */

//--------------------------------------