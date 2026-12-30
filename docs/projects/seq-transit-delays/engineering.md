---
title: System development · SEQ Transit Delays
tags:
  - SEQ Transit Delays
  - System development
short: "The live feed forgets, so a job reads it about every 5 minutes, keeps what it saw and turns it into shares and rates."
---

<p class="crumb"><a href="../">SEQ Transit Delays</a></p>

# System development

<p class="lede">How do you measure lateness from a feed that only shows this moment?</p>

<p class="level"><b>Level 1</b> Overview</p>

## In short

The feed forgets: once a bus has passed a stop, that record is gone. So a job reads it about every 5 minutes, day and night, and keeps what it saw.

An analysis turns the saved readings into shares, rates and middle values, and the page reads small result files made from them.

<div class="facts">
  <div class="fact"><div class="fact__num">5 min</div><div class="fact__label">between 2 readings of the live feed</div></div>
  <div class="fact"><div class="fact__num">15%</div><div class="fact__label">fastest runs on a road piece: the good run that lost time is counted against</div></div>
  <div class="fact"><div class="fact__num">20 s</div><div class="fact__label">one answer from Translink is shared between visitors</div></div>
</div>

<p class="level"><b>Level 2</b> High level</p>

## How it works

<div class="chain">
  <div><span class="chain__n">1</span><strong>Collect</strong>A job on GitHub reads the live feed about every 5 minutes and saves the next stops of every bus, train, ferry and tram. Each reading starts the next one.</div>
  <div><span class="chain__n">2</span><strong>Match</strong>Each record is matched to the timetable: this bus, this trip, this stop, this planned time.</div>
  <div><span class="chain__n">3</span><strong>Measure</strong>Lost time on a piece of road is the run time minus a good run on the same piece.</div>
  <div class="chain--end"><span class="chain__n">4</span><strong>Show</strong>After each reading the job publishes small result files and the page reads them. One server function adds the buses on the road now.</div>
</div>

## Decisions that shaped it

| Decision | Why |
|---|---|
| Lost time is counted against a good run on the same road | The timetable already has slow roads built into it. A good run, the fastest 15% of buses seen there, shows what the road can do |
| Each finished day is kept as counts, not as a middle value | The middle values of 7 days cannot be put together into the middle value of a week. Counts can: how many trips of a route ended how many minutes late, hour by hour. So a week can be put next to the week before |
| A reading every 5 minutes, and what it loses, is said on the page | 5 minutes is the shortest interval GitHub offers for a scheduled job, and a run can start late. The feed drops a stop about a minute after the bus has passed it, so most stop times are the feed's last forecast, not a measured arrival. A bus or trip that disappears from the feed between 2 readings is left out. The page prints how much of its data is forecast |
| No key, no account, nothing kept about visitors | One server function reads Translink and shares one answer for 20 seconds, so visitors never call Translink themselves. The page loads scripts and styles only from itself |

<div class="others"><span class="label">Other views of this project</span><a href="../product/">Product</a></div>
