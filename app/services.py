
import httpx
import asyncio
import random


CATFACTS_API = "https://catfact.ninja/facts"
MEOWFACTS_API = "https://meowfacts.herokuapp.com/"

FACT_POOL = []

TIMEOUT = httpx.Timeout(10.0)


async def fetch_catfacts(client):
    """Fetch a batch of facts from catfact.ninja."""

    response = await client.get(
        CATFACTS_API,
        params={"limit": 100}
    )

    response.raise_for_status()

    data = response.json()

    return [
        item["fact"].strip()
        for item in data.get("data", [])
        if isinstance(item.get("fact"), str) and item["fact"].strip()
    ]


async def fetch_meowfacts(client):
    """Fetch multiple facts from MeowFacts."""

    response = await client.get(
        MEOWFACTS_API,
        params={"count": 10}
    )

    response.raise_for_status()

    data = response.json()

    return [
        item.strip()
        for item in data.get("data", [])
        if isinstance(item, str) and item.strip()
    ]


async def load_fact_pool():
    """Fetch facts from all providers concurrently."""

    async with httpx.AsyncClient(timeout=TIMEOUT) as client:

        results = await asyncio.gather(
            fetch_catfacts(client),
            fetch_meowfacts(client),
            return_exceptions=True
        )

    all_facts = []

    for result in results:

        if isinstance(result, Exception):
            print(f"Fact API error: {result}")
            continue

        all_facts.extend(result)

    # Remove duplicates (case and whitespace insensitive).
    unique_facts = {}

    for fact in all_facts:
        normalized = " ".join(fact.split()).casefold()

        if normalized:
            unique_facts.setdefault(normalized, fact)

    FACT_POOL.extend(unique_facts.values())

    random.shuffle(FACT_POOL)

    print(f"Loaded {len(unique_facts)} unique cat facts.")


async def get_cat_fact():
    """Return a random fact from the local pool."""

    if not FACT_POOL:
        await load_fact_pool()

    if not FACT_POOL:
        raise RuntimeError("Unable to retrieve cat facts.")

    return FACT_POOL.pop()


def get_cat_image():
    """Return a random cat image URL."""

    return "https://cataas.com/cat?random=true"
