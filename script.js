let userForm = document.querySelector('#user-form')
let usersContainer = document.querySelector('#users-body')
const userName = document.getElementById('name')
const userFamily = document.getElementById('family')
const userAge = document.getElementById('age')
const userCity = document.getElementById('city')
const addBtn = document.getElementById('add-btn')
// ADDED: the rest of the elements we need
const clearBtn = document.getElementById('clear-btn')
const usersCount = document.getElementById('users-count')
const emptyState = document.getElementById('empty-state')
const toast = document.getElementById('toast')

let db = null
let objectStore = null
// ADDED: keeps the toast timer so we can cancel it before starting a new one
let toastTimer

window.addEventListener('load', () => {
    // CHANGED: version 15 -> 16, because the store needs to be rebuilt (see upgradeneeded)
    let DBOpenReq = indexedDB.open('UserContainer', 16)

    DBOpenReq.addEventListener('error', (err) => {
        console.warn('Error', err);
    })

    DBOpenReq.addEventListener('success', (event) => {
        db = event.target.result
        console.log('success', event.target.result);

        // ADDED: show the users that are already saved in the database
        renderUsers()
    })

    DBOpenReq.addEventListener('upgradeneeded', (event) => {
        db = event.target.result

        console.log('Old V: ', event.oldVersion);

        console.log('upgrade: ', db.objectStoreNames);

        // CHANGED: the old store had keyPath only, with random IDs that could repeat
        // (Math.random() * 100 gives the same number sometimes, and add() fails on a repeated key).
        // The old store is deleted and created again with autoIncrement,
        // so IndexedDB gives every user a new ID: 1, 2, 3, ...
        // (The users saved in the old store are removed. That's fine for practice.)
        if (db.objectStoreNames.contains('users')){
            db.deleteObjectStore('users')
        }
        objectStore = db.createObjectStore('users', {
            keyPath: 'userID',
            autoIncrement: true
        })

        if (db.objectStoreNames.contains('coures')){
            db.deleteObjectStore('coures')
        }

        console.log('New V: ', event.newVersion);
    })
})

userForm.addEventListener('submit', event => {
    event.preventDefault()

    // CHANGED: no userID here anymore, autoIncrement creates it.
    // The age is saved as a number, and trim() removes extra spaces.
    let newUserObj = {
        name: userName.value.trim(),
        family: userFamily.value.trim(),
        age: Number(userAge.value),
        city: userCity.value.trim()
    }
    
    let tx = db.transaction('users', 'readwrite')

    tx.addEventListener('error', err =>{
        console.warn('TX Error', err);
    })

    // CHANGED: a transaction has no "success" event, it has "complete".
    // The list is refreshed here, after the data is really saved.
    tx.addEventListener('complete', () =>{
        renderUsers()
        showToast('User saved ✓')
    })

    let store = tx.objectStore('users')
    let request = store.add(newUserObj)
    clearInpVaules()

    request.addEventListener('error', err => {
        console.warn('Requst Error', err);
    })

    request.addEventListener('success', event =>{
        console.log(event);
    })
    
})

function clearInpVaules() {
    userName.value = ''
    userFamily.value = ''
    userAge.value = ''
    userCity.value = ''
}

// ADDED: reads all users from the database and builds the table rows
function renderUsers() {
    let tx = db.transaction('users', 'readonly')
    let request = tx.objectStore('users').getAll()

    request.addEventListener('error', err => {
        console.warn('GetAll Error', err);
    })

    request.addEventListener('success', event => {
        let users = event.target.result

        usersContainer.innerHTML = ''   // removes the old rows (and the sample rows from the HTML)
        users.forEach(user => {
            usersContainer.append(createUserRow(user))
        })

        usersCount.textContent = users.length
        // toggle(name, condition): adds "hidden" when the condition is true,
        // so the empty message shows only when there are no users
        emptyState.classList.toggle('hidden', users.length > 0)
    })
}

// ADDED: builds one table row for one user
function createUserRow(user) {
    let tr = document.createElement('tr')

    let idTd = document.createElement('td')
    let idBadge = document.createElement('span')
    idBadge.className = 'id-badge'
    idBadge.textContent = user.userID
    idTd.append(idBadge)

    let nameTd = document.createElement('td')
    nameTd.textContent = user.name

    let familyTd = document.createElement('td')
    familyTd.textContent = user.family

    let ageTd = document.createElement('td')
    ageTd.textContent = user.age

    let cityTd = document.createElement('td')
    let cityBadge = document.createElement('span')
    cityBadge.className = 'city-badge'
    cityBadge.textContent = user.city
    cityTd.append(cityBadge)

    let actionTd = document.createElement('td')
    let deleteBtn = document.createElement('button')
    deleteBtn.type = 'button'
    deleteBtn.className = 'btn-delete'
    deleteBtn.textContent = 'Delete'
    // dataset only stores text, so the ID is converted back to a number when we read it
    deleteBtn.dataset.id = user.userID
    actionTd.append(deleteBtn)

    tr.append(idTd, nameTd, familyTd, ageTd, cityTd, actionTd)
    return tr
}

// ADDED: one click listener for ALL delete buttons (event delegation).
// The rows are created later by JS, so we listen on the container
// and use closest() to find out if a delete button was clicked.
usersContainer.addEventListener('click', event => {
    let deleteBtn = event.target.closest('.btn-delete')
    if (!deleteBtn) return

    // The key in the database is a number, but dataset gives a string, so we use Number()
    deleteUser(Number(deleteBtn.dataset.id))
})

// ADDED: removes one user by its ID
function deleteUser(userID) {
    let tx = db.transaction('users', 'readwrite')

    tx.addEventListener('error', err => {
        console.warn('Delete Error', err);
    })

    tx.addEventListener('complete', () => {
        renderUsers()
        showToast('User deleted')
    })

    tx.objectStore('users').delete(userID)
}

// ADDED: removes all the users
clearBtn.addEventListener('click', () => {
    let tx = db.transaction('users', 'readwrite')

    tx.addEventListener('error', err => {
        console.warn('Clear Error', err);
    })

    tx.addEventListener('complete', () => {
        renderUsers()
        showToast('All users removed')
    })

    tx.objectStore('users').clear()
})

// ADDED: shows the toast for 1.5 seconds
function showToast(message) {
    toast.textContent = message
    toast.classList.add('show')
    clearTimeout(toastTimer)   // cancel the previous timer, if any
    toastTimer = setTimeout(() => {
        toast.classList.remove('show')
    }, 1500)
}
