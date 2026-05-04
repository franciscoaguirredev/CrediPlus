import { FlatInterestStrategy } from './FlatInterestStrategy.js';
import { FrenchAmortizationStrategy } from './FrenchAmortizationStrategy.js';

const REGISTRY = {
    plana: () => new FlatInterestStrategy(),
    francesa: () => new FrenchAmortizationStrategy()
};

export function resolveStrategy(name) {
    const factory = REGISTRY[name];
    if (!factory) throw new Error(`Estrategia desconocida: ${name}`);
    return factory();
}

export const STRATEGY_NAMES = Object.keys(REGISTRY);
export { FlatInterestStrategy, FrenchAmortizationStrategy };
