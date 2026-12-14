import argparse
from dataclasses import dataclass
from fractions import Fraction
from typing import Optional


@dataclass(frozen=True)
class Counts:
    plain: int
    marked: int

    def __post_init__(self):
        for n in (self.plain, self.marked):
            if type(n) is not int or n < 0:
                raise ValueError("Use whole, non-negative counts.")

    @property
    def total(self) -> int:
        return self.plain + self.marked

    @property
    def share(self) -> Optional[Fraction]:
        return Fraction(self.marked, self.total) if self.total else None

    def keep(self, plain: int, marked: int) -> "Counts":
        remaining = Counts(plain, marked)
        if plain > self.plain or marked > self.marked:
            raise ValueError("Cannot retain more of either type than were present.")
        return remaining

    def copy_each(self) -> "Counts":
        # Every retained counter gives rise to two of the same type.
        return Counts(2 * self.plain, 2 * self.marked)


def compare(start: Counts):
    # Invented rule for the second group: remove up to 16 plain counters.
    # In both cases the copying step works exactly the same way.
    filtered = start.keep(max(0, start.plain - 16), start.marked)
    return {
        "Equal treatment": (start, start, start.copy_each()),
        "Uneven removal": (start, filtered, filtered.copy_each()),
    }


def display(c: Counts) -> str:
    percent = "undefined" if c.share is None else f"{100 * float(c.share):.1f}%"
    return f"{c.marked} marked out of {c.total} total ({percent})"


def self_test():
    same, uneven = compare(Counts(18, 2)).values()
    assert same[0] == uneven[0]
    assert same[-1] == Counts(36, 4)
    assert all(x.share == Fraction(1, 10) for x in same)
    assert uneven[1] == Counts(2, 2)
    assert uneven[1].marked == uneven[0].marked
    assert uneven[1].share == Fraction(1, 2)
    assert uneven[2] == Counts(4, 4)
    assert uneven[2].share == uneven[1].share
    assert Counts(0, 0).share is None
    assert Counts(0, 9).share == 1
    assert Counts(10, 0).share == 0
    for plain in range(40):
        for marked in range(40):
            start = Counts(plain, marked)
            for before, kept, copied in compare(start).values():
                assert before == start
                assert kept.plain <= before.plain and kept.marked <= before.marked
                assert copied.total == kept.total * 2
                assert copied.share == kept.share
                if not marked:
                    assert copied.marked == 0
    for bad in ((-1, 2), (20, 0), (2, 3), (0.5, 1)):
        try:
            Counts(18, 2).keep(*bad)
        except ValueError:
            continue
        raise AssertionError(f"Should have rejected {bad}")
    print("Checks passed for the example, 1,600 starting pairs and invalid counts.")


def main():
    parser = argparse.ArgumentParser(description="Private paper-counter exercise.")
    parser.add_argument("--quiz", action="store_true", help="pause before each result")
    parser.add_argument("--test", action="store_true", help="run arithmetic checks")
    args = parser.parse_args()
    if args.test:
        if not __debug__:
            parser.error("Run tests without Python's -O flag.")
        self_test()
        return
    print("Private practice only | Paper counters | Fictional counts")
    start = Counts(18, 2)
    print("Start with 18 plain counters and 2 marked counters.")
    print("Keep all in group one. Remove 16 plain counters in group two.")
    print("Then replace every remaining counter with two of the same type.")
    for name, states in compare(start).items():
        print("\n" + name)
        for stage, state in zip(("Initial", "Retained", "Next generation"), states):
            if args.quiz and stage != "Initial":
                input(f"Predict the {stage.lower()} total and marked percentage. Press Enter. ")
            print(f"  {stage:<16} {display(state)}")
    print("\nSelf-check: At which step did the share change without a new mark?")
    print("What would happen with zero marked counters at the start?")


if __name__ == "__main__":
    main()
