// Patron Observer - bus de eventos local
// Implementacion delgada: envuelve EventEmitter para que los listeners
// se conecten en un solo punto (bootstrap) y queden trazables.
import { EventEmitter } from 'node:events';

class EventBus {
    constructor() {
        this._emitter = new EventEmitter();
        this._emitter.setMaxListeners(20);
    }

    /** subscribe(eventName, listener) */
    subscribe(event, listener) {
        this._emitter.on(event, listener);
    }

    /** publish(eventName, payload) - dispara listeners en orden de registro */
    publish(event, payload) {
        this._emitter.emit(event, payload);
    }
}

export const eventBus = new EventBus();

export const Events = Object.freeze({
    CREDIT_CREATED:    'credit.created',
    PAYMENT_REGISTERED: 'payment.registered'
});
