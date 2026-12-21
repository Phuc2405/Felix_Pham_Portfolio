---
title: SEQ Transit Live
hide:
  - toc
tags:
  - SEQ Transit Live
  - Product
  - System development
---

# SEQ Transit Live

<div class="pmeta"><span><b>When</b> Dec 2026</span><span><b>Domain</b> Public transport data, Brisbane</span><span><b>Data</b> Translink open data, CC BY 4.0</span></div>

<p class="lede">A web page that answers one question from open data: where do Brisbane's buses lose time? Which route ends late most often, on which piece of road, and how early or late one bus is at each stop.</p>

<div class="summary3">
  <div><span class="label">The problem</span>Translink publishes where every bus is, a few times a minute. A live map shows only this moment: which route is late most often, and where on the road the time goes, stays unanswered.</div>
  <div><span class="label">What I did</span>Built a collector that saves the live feed every 30 seconds, an analysis that turns what was saved into shares, rates and middle values, and a page with 3 tabs that reads the result.</div>
  <div><span class="label">Outcome</span>A live page: the whole network on one screen, routes ranked by how often their trips end late, the road pieces that hold up the most buses, and a trip from A to B timed from what buses really did.</div>
</div>

<figure class="shot"><img src="../../images/projects/seq-transit-live.jpg" alt="The overview tab: 4 figures for the whole network, a bar chart of late trips for each hour of the day, and 3 short lists of routes and road pieces" loading="lazy"><figcaption>The overview: the whole network on one screen. A click on a route or a piece of road opens it in the next tab.</figcaption></figure>

## What the page answers

| Tab | The question | How it answers |
|---|---|---|
| Overview | How are the buses running? | The share of trips that ended late, late trips hour by hour, and the 5 routes and 5 road pieces to look at first |
| Routes and roads | Which route should be improved, and where on the road? | Routes ranked by their share of late trips. A map of road pieces, read by road (buses held up per hour) or by one route (what its typical bus loses on each piece) |
| Your trip | How long should I allow from A to B? | Any 2 places: the walk, the bus and 1 change if needed, timed from real buses. One bus stop by stop, and a forecast for a bus that is late now |

<figure class="shot"><img src="../../images/projects/seq-transit-live-roads.jpg" alt="The road view: a map of Brisbane with road pieces drawn in orange, darker where more buses are held up, beside a ranked list and a card for the picked piece" loading="lazy"><figcaption>Where on the road: each line is the road between 2 stops, darker where more buses are held up.</figcaption></figure>

## How it works

<div class="chain">
  <div><span class="chain__n">1</span><strong>Collect</strong>The live position and next stops of every bus are saved every 30 seconds.</div>
  <div><span class="chain__n">2</span><strong>Match</strong>Each record is matched to the timetable: this bus, this trip, this stop, this planned time.</div>
  <div><span class="chain__n">3</span><strong>Measure</strong>Lost time on a piece of road is the run time minus a good run on the same piece.</div>
  <div class="chain--end"><span class="chain__n">4</span><strong>Show</strong>The page reads small result files. One server function adds the buses on the road now.</div>
</div>

## Decisions that shaped it

| Decision | Why |
|---|---|
| Shares, rates and middle values, never running totals | A total grows with every hour collected, and a busy route always looks worst. A share can be compared between routes and between days |
| Lost time is counted against a good run on the same road | The timetable already has slow roads built into it. A good run, the fastest 15% of buses seen there, shows what the road can do |
| Every route on a road piece, and one route across its pieces | If most routes slow down at the same place, the road is the likely reason. If only one does, look at that route first |
| Thin data is said out loud | A route is ranked from 20 trips and an hour of the day is drawn from 20 trips. Below that the page says "too few to say" |
| No key, no account, nothing kept about visitors | One server function reads Translink and shares one answer for 20 seconds, so visitors never call Translink themselves. The page loads scripts and styles only from itself |

<div class="aside" markdown>
Data: Translink, Queensland Government, licensed under CC BY 4.0, joined and summarised here. An independent project: Translink and the Queensland Government are not involved in it.
</div>

<div class="links-row"><a class="btn btn--solid" href="https://seq-transit-live.vercel.app">Open the live page</a></div>
