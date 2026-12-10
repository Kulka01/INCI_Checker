
const inputBtn = document.getElementById("input-btn")
const inciInput = document.getElementById("inci-input")
const results = document.getElementById("results")
const resultBody = document.getElementById("result-body")
const raport = document.getElementById("raport")


function analyzeIngredients() {
    results.textContent = ""
    const INCI = inciInput.value
    if (INCI.trim() === "") {
        resultBody.style.display = "none"
        resultBody.textContent = ""
        raport.style.display = "none"
        results.textContent = ""
        const resultsNone = document.createElement("p")
        resultsNone.textContent = "Nie wprowadzono listy składników."
        results.append(resultsNone)
        return
    }

    //Clearing the INCI from headers:
    const INCIHeaders = [
        'ingredients (inci) : :','ingredients (inci):', 'ingredients (inci) :','ingredients (inci)', '"ingredients":','"ingredients"','"ingredients:',
        'składniki/ingredients (inci):','składniki/ingredients (inci)','składniki / ingredients:','składniki / ingredients','składniki/ingredients:',
        'składniki/ingredients',
        'ingredients: :','ingredients : :','ingredients::','ingredients :','ingredients:','ingredients','ingrédients:','ingrédients',
        'składniki: :','składniki : :','składniki::','składniki :','składniki:','składniki','skład: :','skład::','skład :',
        'skład:','skład', 'inci:', 'inci'
    ]
    const inputWithoutCode = INCI.replace(/^[\s(]*(?:[A-Z]\d+|\d+\s*[A-Z])(?:\s*-\s*|\s+)/i, "")
    const normalizedINCI = inputWithoutCode.trimStart().toLowerCase()

    const foundHeader = INCIHeaders.find(header =>
        normalizedINCI.startsWith(header)
    )
    const clearIngredientsList = foundHeader
    ?normalizedINCI.slice(foundHeader.length).trimStart()
    : normalizedINCI
    const cleanedIngredientsList = clearIngredientsList.replace(/\s*\(f\.i\.l\..*$/i, "").trim()

    const ingredients = cleanedIngredientsList.split(/[,•;●･]|\s+-\s+/)

     // Normalizing ingredient names for database matching:
     function normalizeName(name) {
        return name.toLowerCase().replace(/[^a-z0-9]/g, "")
    }
     // Finding ingredients in the database:
    const foundIngredientsArray = ingredients
       .map(ingredient => ingredient.trim())
       .map(originalName => {
           const normalizedName = normalizeName(originalName)
           const foundIngredient = Object.values(INCIDataBase1).find(item =>
               item.name === normalizedName
            )

        if (foundIngredient) {
            return {
                ...foundIngredient,
                displayName: originalName
            }
        }
    })
    .filter(item => item !== undefined)

    // Setting priority to enable proper card listing:
    const priority = {
        bad: 1,
        warning: 2,
        good: 3
    }

    const sortedIngredients = foundIngredientsArray.sort((a, b)=>{
        const categoryA = a.category
        const categoryB = b.category
        return priority[categoryA] - priority[categoryB]
    })

    let foundIngredients = false
    resultBody.style.display = "none"
    resultBody.textContent = ""
    raport.style.display = "none"


    
// Finding ingredients:
for (let i = 0; i < sortedIngredients.length; i++) {
    let ingredient = sortedIngredients[i]
    foundIngredients = true
    
        resultBody.style.display = "block"
        raport.style.display = "block"

        // creating elements:
        const card = document.createElement("div")
        const ingredientName = document.createElement("h3")
        const details = document.createElement("div")
        const message = document.createElement("p")

        card.classList.add("ingredient-card")

        ingredientName.textContent = ingredient.displayName
        message.textContent = ingredient.message
        const category = ingredient.category

        const categoryIcon = document.createElement("span")
        categoryIcon.classList.add("category-icon")
        categoryIcon.classList.add(category)

        const cardHeader = document.createElement("div")
        const headerLine = document.createElement("span")
        headerLine.classList.add("header-line")

        const badge = document.createElement("span")
        cardHeader.classList.add("card-header")
        badge.classList.add("badge")
        badge.classList.add(category)

        if (category === "good") {
            categoryIcon.textContent = "✓"
            badge.textContent="BEZPIECZNY"
        } else if (category === "warning") {
            categoryIcon.textContent = "!"
            badge.textContent="UWAGA"
        } else if (category === "bad") {
            categoryIcon.textContent = "✖"
            badge.textContent="NIEZALECANY"
        }

        details.append(categoryIcon, message)
        cardHeader.append(ingredientName, headerLine, badge)
        card.append(cardHeader, details)
        resultBody.append(card)

     }
   
    // Message when no ingredients were found:
    if (!foundIngredients) {
        const resultsFalse = document.createElement("p")
        resultsFalse.innerHTML  = "Nie znaleziono składników z naszej bazy. Upewnij się, że lista INCI została poprawnie wklejona. <br>Jeśli tak, to dobry znak! Żadna z rozpoznanych substancji nie wymaga w tym przypadku dodatkowej uwagi na podstawie naszej bazy. <br>Pamiętaj jednak, że brak ostrzeżeń nie jest równoznaczny z potwierdzeniem bezpieczeństwa całego kosmetyku."
        results.append(resultsFalse)
    }
}
inputBtn.addEventListener("click", analyzeIngredients)

inciInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault()
        analyzeIngredients()
    }
})
