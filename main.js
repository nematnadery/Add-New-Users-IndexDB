let userForm = document.querySelector('#user-form')
let usersContainer = document.querySelector('#users-body')
const userName = document.getElementById('name')
const userFamily = document.getElementById('family')
const userAge = document.getElementById('age')
const userCity = document.getElementById('city')
const addBtn = document.getElementById('add-btn')

let db = null
let objectStore = null

window.addEventListener('load', () => {
    let DBOpenReq = indexedDB.open('UserContainer', 15)

    DBOpenReq.addEventListener('error', (err) => {
        console.warn('Error', err);
    })

    DBOpenReq.addEventListener('success', (event) => {
        db = event.target.result
        console.log('success', event.target.result);
    })

    DBOpenReq.addEventListener('upgradeneeded', (event) => {
        db = event.target.result

        console.log('Old V: ', event.oldVersion);

        console.log('upgrade: ', db.objectStoreNames);
        if (!db.objectStoreNames.contains('users')){
            objectStore = db.createObjectStore('users', {
                keyPath: 'userID'
            })
        }

        if (db.objectStoreNames.contains('coures')){
            db.deleteObjectStore('coures')
        }

        console.log('New V: ', event.newVersion);
    })
})
userForm.addEventListener('submit', event => {
    event.preventDefault()

    let newUserObj = {
        userID: Math.floor(Math.random() * 100),
        name: userName.value,
        family: userFamily.value,
        age: userAge.value,
        city: userCity.value
    }
    
    let tx = db.transaction('users', 'readwrite')

    tx.addEventListener('error', err =>{
        console.warn('TX Error', err);
    })

    tx.addEventListener('success', event =>{
        console.log(event);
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