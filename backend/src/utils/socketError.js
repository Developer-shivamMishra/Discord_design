const socketError = (socket, callback, event, message) => {
    const response = { success: false, message };

    if (typeof callback === "function") {
        return callback(response);
    }

    return socket.emit(event, response);
};

module.exports = socketError;
