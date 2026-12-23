export function parsePrice(text: string): number {
    const priceString = text.split('$');
    return parseFloat(priceString[1]);
}

export function sumPrices(texts: string[]): number{
    let total = 0;
    for (const text of texts) {
        total += parsePrice(text);
    }
    return total
}