let db = null

window.addEventListener('load', () => {
    let DBOpenReq = indexedDB.open('UserContainer', 10)

    DBOpenReq.addEventListener('error', (err) => {
        console.warn('Error', err);
    })

    DBOpenReq.addEventListener('success', (event) => {
        console.log('success', event.target.result);
    })

    DBOpenReq.addEventListener('upgradeneeded', (event) => {
        db = event.target.result

        console.log('Old V: ', event.oldVersion);

        console.log('upgrade: ', db.objectStoreNames);
        if (!db.objectStoreNames.contains('users')){
            db.createObjectSrore('users')
        }
        if (db.objectStoreNames.contains('coures')){
            db.deleteObjectStore('coures')
        }

        console.log('New V: ', event.newVersion);
    })
})

