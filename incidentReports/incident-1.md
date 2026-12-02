# Incident: 2026-12-02 13-13-00
**All times are in UTC-7**
## Summary

Between the hour of 13:13 and 13:38 on Wednesday, December 2, 2026, 100% of users encountered a critical Pizza Factory Order Failure. The event was triggered by a chaos event at 13:13. The chaos event contained an error within an external api to our pizza factory vendor. 

An issue in the Pizza Factory caused a critical Pizza Order Failure. The customers were not charged for unfulfilled orders. The event was detected by Grafana Monitoring. On-call staff reported promptly to this critical alert by observing error logs, and other grafana metrics such as error rate. 

## Detection

The team detected this incident when the Pizza Creation Failure Alert was triggered through Grafana Alerts. The Pizza DevOps on-call staff were paged.

The first individual that was paged, responded and no further notifications or actions were needed. They were able to examine the log details, which provided insight into how to resolve the situation.

Time to detection and resolution could have been improved if the team had written and maintained a procedural playbook.

## Impact

For 25 minutes between 13:13 and 13:38 on 12/02/2026, users experienced the failure of placing a pizza order.

External users were impacted by issues related to placing pizza orders.

Internal users were impacted by issues related to fulfilling orders.

There were 0 support cases that were raised during this incident.

## Timeline

All times are UTC-7.
- _13:13_ - first pizza factory failure
- _13:14_ - Pizza Creation Failure Alert changes from normal to alerting status
- _13:15_ - Pizza DevOps On-call engineer is paged
- _13:16_ - On-call engineer begins investigating alert
- _13:20_ - On-call engineer observes grafana dashboard and metrics, noting abnormalities in pizza purchases, error rates, and request latency
- _13:25_ - On-call engineer begins reading error logs
- _13:32_ - On-call engineer makes and deploys patch (going to the resolution website)
- _13:37_ - Alert status returns to normal
- _13:38_ - On-call engineer runs testing script and observes normal pizza ordering behavior
- _13:39_ - On-call engineer resolves alert on grafana
- _13:50_ - On-call engineer begins work on incident report

## Response

After receiving a page at 13:15, Chloe Sneddon came online at 13:16 in Grafana. This engineer was familiar with the Pizza application and Grafana alerting system.

Chloe first observed the grafana dashboard for irregularities. At the time the event occurred, there was a visible increase in request latency and error rate. Conversely, there was a decreased revenue and pizza purchases per min decreased to 0.

Chloe then opened the error logs. She downloaded a csv to be able to observe log state more easily. There, she noticed that the error message stated, "Failed to fulfill order at Factory". Investigating further, she found res_body had a property called "followLinkToEndChaos". She proceeded to follow the link. This link returned a success notification for resolving chaos. 

Chloe proceeded to observe recent pizza creation events, noting 100% rate of a successful statusCode 200.

Chloe then resolved the alert through Grafana.

A possible delay that occurred was downloading the error log csv. It would have been more efficient to first observe a few error logs before trying to compare them across the time as this ended up not being necessary.

## Root cause

A permissions leak allowed an external vendor, Pizza Factory, the ability to cause chaos on the production environment. This happened because this vendor had access to an admin account. An admin account has the ability to begin chaos.

## Resolution

By following the link (https://pizza-factory.cs329.click/api/support/7636fe7ec1624e62ac7ec9fcddb92508/report/7w9caxsu) reported in the response body followLinkToEndChaos, the issue was able to be resolved. This issue was able to be resolved due to the combination of alerts, and error logs. Observing the error logs provided insight into the issue and how to resolve it.

A faster response could have occurred if logs had been observed generally, before escalating to a more intensive procedure (downloading a csv). Additionally, team response could be improved with the use of a playbook for future incidents.

## Prevention

This is the first recorded incident for JWT Pizza, so there are no prior related incidents.


## Action items

1. Removal of Admin permissions to be able to cause chaos - Owner: Pizza DevOps, Chloe Sneddon - Due: 12/09/2026 - tracked on github
2. Development permissions need to be implemented on service application that allow dev users to enable chaos - Owner: Pizza DevOps, Chloe Sneddon - Due: 12/10/2026 - tracked on github
3. Development of playbook for future incidents. - Owner: Pizza DevOps, Chloe Sneddon - Due: 12/15/2026 - tracked on github
