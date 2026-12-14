# Antibiotic Resistance and Natural Selection

I created this Python exercise for my general education biology class.
It uses paper counters to explore how a trait can become more common
without any new individuals gaining it. Imagine that a mark represents
antibiotic resistance already present in part of a population.

## Run the exercise

You need Python 3.7 or later. The script uses only the Python standard library.
From the folder containing `selection_practice.py`, run the quiz to predict
each result before you see it.

```sh
python3 selection_practice.py --quiz
```

Write down your predicted total and percentage of marked counters, then press
**Enter** to reveal the result. The quiz doesn't record or grade answers.
To see all the results at once, run `python3 selection_practice.py` without
`--quiz`. On Windows, you can use `py` in place of `python3`.

## Follow along with paper counters

Start each group with **18 plain counters and 2 marked counters**.

1. **Equal treatment** — Keep all 20 counters in the first group.
2. **Uneven removal** — Remove 16 plain counters from the second group.
3. **Next generation** — In both groups, replace each remaining counter with
   two of the same type.

At each stage, divide the number of marked counters by the total and multiply
by 100. When does the percentage change? What would happen if you started
with zero marked counters?

<details>
<summary>Check your predictions</summary>

Each cell shows the number of marked counters out of the total.

| Group | Initial | Retained | Next generation |
| --- | --- | --- | --- |
| Equal treatment | 2 of 20 (10%) | 2 of 20 (10%) | 4 of 40 (10%) |
| Uneven removal | 2 of 20 (10%) | 2 of 4 (50%) | 4 of 8 (50%) |

The marked share rises from 10% to 50% when the second group loses 16 plain
counters. It still has exactly two marked counters at that point. Doubling
both types preserves their proportions, so both groups end with four marked
counters but very different percentages.

If you start with zero marked counters, none appear. If no counters remain,
the percentage is undefined.

</details>

## Check the arithmetic

```sh
python3 selection_practice.py --test
```

The built-in checks cover the worked example, 1,600 starting combinations,
and invalid counts.
