function generateID() {
    return `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

export {generateID};
