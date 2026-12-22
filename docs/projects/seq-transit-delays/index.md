---
title: SEQ Transit Delays
hide:
  - toc
tags:
  - SEQ Transit Delays
  - Product
  - System development
---

# SEQ Transit Delays

<div class="pmeta"><span><b>When</b> Dec 2026</span><span><b>Domain</b> Public transport data, Brisbane</span><span><b>Data</b> Translink open data, CC BY 4.0</span></div>

<p class="lede">A web page that answers one question from open data: where are Brisbane's buses delayed? Which route ends late most often, on which piece of road, and how early or late one bus is at each stop. The same page covers the trains, ferries and trams of South East Queensland, and 6 more bus areas.</p>

<div class="summary3">
  <div><span class="label">The problem</span>Translink publishes where every bus is, a few times a minute. A live map shows only this moment: which route is late most often, and where on the road the time goes, stays unanswered.</div>
  <div><span class="label">What I did</span>Built a job that reads the live feed about every 5 minutes, day and night, and saves it, an analysis that turns what was saved into shares, rates and middle values, and a page with 3 tabs that reads the result.</div>
  <div><span class="label">Outcome</span>A live page: the whole network on one screen, routes ranked by how often their trips end late, the road pieces that hold up the most buses, and a trip from A to B timed from what buses really did.</div>
</div>

## What the page answers

<div class="modes">
  <div class="modes__group"><span class="label">Where the delays are</span>
      <figure><a href="../../images/projects/seq-transit-delays-overview.jpg"><img src="../../images/projects/seq-transit-delays-overview.jpg" alt="The overview: 15% of trips ended late, a bar chart of late trips for each hour of the day with the worst hour at 38%, and 3 short lists of routes and road pieces" loading="lazy"></a><figcaption><strong>How are the buses running.</strong> The share of trips that ended late, late trips hour by hour, and the routes and road pieces to look at first.</figcaption></figure>
      <figure><a href="../../images/projects/seq-transit-delays-routes.jpg"><img src="../../images/projects/seq-transit-delays-routes.jpg" alt="A ranked table of routes: route 204 on top with 37% of 43 trips late, each row with a 3-part bar and a sentence on what the lateness looks like" loading="lazy"></a><figcaption><strong>Which route to improve.</strong> Routes ranked by their share of late trips, with what the lateness looks like on each.</figcaption></figure>
      <figure><a href="../../images/projects/seq-transit-delays-roads.jpg"><img src="../../images/projects/seq-transit-delays-roads.jpg" alt="A map of Brisbane with road pieces drawn in orange, darker where more buses are held up, beside the card of the picked piece: 10 buses held up per hour, 23% of those that pass" loading="lazy"></a><figcaption><strong>Where on the road.</strong> Each line is the road between 2 stops, darker where more buses are held up. A click opens the piece and its routes.</figcaption></figure>
  </div>
  <div class="modes__group"><span class="label">Your trip</span>
      <figure><a href="../../images/projects/seq-transit-delays-a-to-b.jpg"><img src="../../images/projects/seq-transit-delays-a-to-b.jpg" alt="A trip from Upper Mt Gravatt to the City to arrive by 8:30 am: leave by 7:56 am on route 573, in time 100% of 11 journeys seen, with the walk and the ride as steps and other routes in a table" loading="lazy"></a><figcaption><strong>From A to B.</strong> Any 2 places and a time to arrive by: when to leave, and how often that departure was in time.</figcaption></figure>
      <figure><a href="../../images/projects/seq-transit-delays-catch.jpg"><img src="../../images/projects/seq-transit-delays-catch.jpg" alt="A map of the city centre with every stop as a dot and a place marked you, beside the answer for route M2 at King George Square: a 3 minute walk, leave by 5:30 pm for the bus expected at 5:34 pm, 82% on time at this stop in the afternoon peak" loading="lazy"></a><figcaption><strong>Catch a ride.</strong> Click a stop on the map: the walk from where you are, how often the route is on time there, and when to leave for the next one.</figcaption></figure>
      <figure><a href="../../images/projects/seq-transit-delays-stops.jpg"><img src="../../images/projects/seq-transit-delays-stops.jpg" alt="Route M2 from RBWH station to UQ Lakes station: 1.5 minutes early at the end, a map of its stops and a step chart of minutes late at each stop, red for time lost and blue for time won back" loading="lazy"></a><figcaption><strong>Late or early at each stop.</strong> One route between 2 stops: minutes late at each stop, drawn as steps of time lost and time won back.</figcaption></figure>
  </div>
</div>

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
| Shares, rates and middle values, never running totals | A total grows with every hour collected, and a busy route always looks worst. A share can be compared between routes and between days |
| Lost time is counted against a good run on the same road | The timetable already has slow roads built into it. A good run, the fastest 15% of buses seen there, shows what the road can do |
| Each finished day is kept as counts, not as a middle value | The middle values of 7 days cannot be put together into the middle value of a week. Counts can: how many trips of a route ended how many minutes late, hour by hour. So a week can be put next to the week before |
| Every route on a road piece, and one route across its pieces | If most routes slow down at the same place, the road is the likely reason. If only one does, look at that route first |
| A reading every 5 minutes, and what it loses, is said on the page | 5 minutes is the shortest interval GitHub offers for a scheduled job, and a run can start late. The feed drops a stop about a minute after the bus has passed it, so most stop times are the feed's last forecast, not a measured arrival. A bus or trip that disappears from the feed between 2 readings is left out. The page prints how much of its data is forecast |
| Thin data is said out loud | A route is ranked from 20 trips and an hour of the day is drawn from 20 trips. Below that the page says "too few to say" |
| No key, no account, nothing kept about visitors | One server function reads Translink and shares one answer for 20 seconds, so visitors never call Translink themselves. The page loads scripts and styles only from itself |

<div class="aside" markdown>
Data: Translink, Queensland Government, licensed under CC BY 4.0, joined and summarised here. An independent project: Translink and the Queensland Government are not involved in it.
</div>

<div class="links-row"><a class="btn btn--solid" href="https://seq-transit-delays.vercel.app">Open the live page</a></div>
