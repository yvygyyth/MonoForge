export const calculateBasisRate = (currentPrice: string | number, indexPrice: string | number): string => {
    const price = typeof currentPrice === 'string' ? parseFloat(currentPrice) : currentPrice;
    const index = typeof indexPrice === 'string' ? parseFloat(indexPrice) : indexPrice;

    if (index === 0 || isNaN(price) || isNaN(index)) {
        return '0';
    }

    const basisRate = ((price - index) / index).toFixed(8);
    return basisRate;
}