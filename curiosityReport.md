# Trivy

## Description
I started off wanting to do my curiosity report on Docker images. After doing some research on those, I came across an open source tool called Trivy. The purpose of Trivy is to "find vulnerabilities (CVE) & misconfigurations (IaC) across code repositories, binary artifacts, container images, and Kubernetes clusters" (https://trivy.dev/). I learned that CVE stands for "Common Vulnerabilities and Exposures" and Iac stands for Infrastructure as code meaning config files that define infrastructure.

I'm personally interested in this check for a personal project I'm working on (a habit tracker). Maintaining a secure codebase is a big priority to my goals for the project. Using Trivy for my project and integrating it into my ci/cd pipeline could be especially helpful.

I think this product relates to the class because it is quality assurance for the deployment process. This is one way to have more confidence in your deployments because you gain more information about the quality of your container and infrastructure code. Trivy can support security checks as part of the CI/CD pipeline.

## Research
I started off by going to the Trivy site (https://trivy.dev/). There I found the documentation for usage. I then watched a youtube tutorial to understand better what was possible with trivy and how it is actually being used (https://www.youtube.com/watch?v=Ft4QKupo0iM). I also read resources linked on the trivy's documentation github (resources are linked on their website listed above). One of these documentation sites I used was (https://github.com/aquasecurity/trivy/blob/main/docs/guide/scanner/secret.md). I focused my general research on all the aspects of Trivy but mainly expiramented with the one most relavant to my project - secret scanning.

### How does Trivy work?
Trivy works by finding software dependencies and configuration files in the target. It then applies the checks that are specified through the scanner input. Each non-custom scan uses different data sources that are constantly updated and maintained by Trivy. Finally, it generates a report about its findings based on matching query responses from the database.

### How is Trivy used?
- Each command follows the same format where targets and scanners can be defined. Scanners are what you want to scan for and targets are what you are scanning (i.e. your docker image).

```bash
$ trivy image --image-config-scanners [vuln,misconfig,secret,license] [YOUR_IMAGE_NAME] 
```
- Trivy then returns a report of its findings, classifying the severity. 

#### What does Trivy scan for?
1. Secrets
2. Vulnerabilities
3. Misconfigurations
4. Licenses

#### Other Trivy features
- Integration with various other tools (github actions, vs code, etc.) 
- Partially customizable scanners

## Experiment
I first installed trivy using the following command

```bash
brew install trivy
```

Next, I opened an existing project that I was comfortable experimenting on. I set up a docker image (static-analyzer-image) for this project since it did not already have one.

I then ran the following command:

```bash
trivy image static-analyzer-image
```
the top of the output report is shown below.

![Trivy_Report_1](Trivy_Report_1.png)

I wanted to test what kind of secrets it would detect so I added an .env file that would be added to my docker image. The env file contents are shown below (all values are fake). The command I used to run just the secret scanner was as follows `trivy image --scanners secret static-analyzer-image` where static-analyzer-image is my Docker Image.

```
AWS_ACCESS_KEY_ID=AKIA0000000000000000
A_RANDOM_KEY=1020394
UNIQUE_ID=AIKBKL9
POSTGRES_PASSWORD=PASSWORD
ACCESS_KEY=2049556
```

After running the report, 1 critical error was generated for AWS_ACCESS_KEY_ID. None of the other values were flagged. After some research, I learned that the shape of the key is what Trivy looks for rather than the title of the key. Proof that this is true is shown below with my .env file contents and subsequent report.

```
AWS_ACCESS_KEY_ID=AKIA0000000000000000
A_RANDOM_KEY=AKIA0000000000000001
UNIQUE_ID=AIKBKL9
POSTGRES_PASSWORD=PASSWORD
ACCESS_KEY=2049556
GITHUB_TOKEN=ghp_000000000000000000000000000000000000
```
![Trivy_Report_2](Trivy_Report_2.png)

Note that A_RANDOM_KEY changed so the shape reflected that of an AWS key. This was then reported as critical in this second report even though the key name does not reflect its contents.

I think this key-shape detection is useful for catching accidental secret exposures but I also wondered about other keys or secrets that don't follow a pattern. Trivy doesn't have an automatic way of detecting keys or passwords that don't follow a pattern. Instead, I created a custom secret detection rule where anything with `password=` would be flagged as critical.

Creating a custom rule was fairly simple. I first created a file called `trivy-secret.yaml`. When the secret scanner is run, trivy automatically searches for this file in the directory from where the secret scanner is run. Using [this documentation](https://github.com/aquasecurity/trivy/blob/main/docs/guide/scanner/secret.md), I formatted my yaml file as follows:

```yaml
rules:
  - id: password-assignment
    category: custom
    title: Password assignment
    severity: CRITICAL
    keywords:
      - password
    regex: '(?i)(?P<key>password)\s*=\s*(?P<secret>\S+)'
    secret-group-name: secret
```
POSTGRES_PASSWORD=PASSWORD was then successfully reported in the generated report.

![Trivy_Report_3](Trivy_Report_3.png)


## What I learned
In this curiosity report, I learned that Trivy is a useful CI/CD tool designed to give developers confidence in the security and implementation of their infrastructor as code. There is customization in some Trivy scanners. These are easy to define and view. I learned how to use Trivy, how to define custom rules, how to read the results, and ways to implement this tool into my development pipelines. I also learned how trivy detects secrets. Although my experimentation existed on my local machine, it would be easy to add this to a ci.yml file and run this when the image is created in a different location like github. 