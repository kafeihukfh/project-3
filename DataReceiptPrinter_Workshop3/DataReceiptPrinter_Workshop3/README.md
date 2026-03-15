## Name
DataReceiptPrinter


## Date
March 2026


## Author
Fanhao Kong


## Instructions
1.Download and unzip the project files.

2.Drag the project folder into VS Code (Visual Studio Code) and open it.

3.Open the Terminal in VS Code.

4.Install the dependencies: npm install

5.Start the server: node app.js

6.Open the following address in your browser: http://localhost:4000


## Blurb
Data Receipt Printer aims to make the normally invisible processes of digital data tracking visible.

On most digital platforms, user actions such as clicks, movements, and time spent on a page are constantly recorded and converted into data. However, these processes usually remain hidden within backend systems. This project exposes that mechanism by translating every user action into a printed record.

At the centre of the screen, an endlessly scrolling “paper strip” mimics the appearance of a thermal receipt printer. Every click, mouse movement, and second of interaction becomes a new line in the receipt. Over time, the system accumulates behavioural traces and formats them as machine-like logs.

Rather than hiding the tracking process, the work deliberately visualises it, revealing how everyday digital interactions are captured, structured, and stored as data.


## Interaction

The system automatically records several types of user behaviour, including:

Mouse clicks

Mouse movement distance

Time spent on the page

Interaction events

These behavioural traces are continuously translated into text entries and printed as receipt lines.

## Requirements
### Software

To run the project locally, the following software is recommended:

A modern web browser (Chrome, Edge, Firefox, or Safari)

Node.js (optional, for running a local server)

VS Code (recommended for opening and running the project)

### Hardware
The project is a browser-based interactive work and requires minimal hardware:

A computer (Windows, macOS, or Linux)

Mouse or trackpad

Keyboard

Display monitor


## reference

1. van Dijck, J. (2014) Datafication, dataism and dataveillance: Big Data between scientific paradigm and ideology https://doi.org/10.24908/ss.v12i2.4776
This piece directly points out that datafication is not merely a technical process, but is also underpinned by ideological premises; indeed, metadata and data have become the ‘currency’ people pay for communication services. By printing clicks, movements and dwell times as ‘receipts’, our project serves to reveal this implicit exchange relationship.

2. Mejias, U.A. and Couldry, N. (2019) Datafication https://doi.org/10.14763/2019.4.1428
This article defines ‘datafication’ as the quantification of human life through digital information, often for economic gain. This resonates closely with our project, as we transform ‘seemingly ordinary web interactions’ into behavioural data that can be measured, accumulated and presented.