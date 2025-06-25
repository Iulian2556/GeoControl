# Test Report

<The goal of this document is to explain how the application was tested, detailing how the test cases were defined and what they cover>

# Contents

- [Test Report](#test-report)
- [Contents](#contents)
- [Dependency graph](#dependency-graph)
- [Integration approach](#integration-approach)
- [Tests](#tests)
- [Coverage](#coverage)
  - [Coverage of FR](#coverage-of-fr)
  - [Coverage white box](#coverage-white-box)

# Dependency graph

     <report the here the dependency graph of EzElectronics>

``` plantuml
title GeoControl Dependency graph

skinparam componentStyle rectangle
skinparam packageStyle rectangle

component ORM

component infrastructureService
component mapperService
component statsService
component validationService 
component utils
component authService
component errorService
component loggingService

utils --> errorService
errorService --> loggingService

package Middleware {
  [authMiddleware] --> authService
  [errorMiddleware] --> errorService
}

package "Authentication Module" as AM {
  [AuthRoutes] --> [AuthController]
  [AuthController] --> authService
}

package "User Module" as UM {
  [UserRoutes] --> [UserController] : UserDTO
  [UserRoutes] --> Middleware

  [UserController] --> [UserRepository]
  [UserController] --> mapperService
  
  [UserRepository] --> ORM : UserDAO
  [UserRepository] --> utils
}

package "Network Module" as NM {
  [NetworkRoutes]     --> [NetworkController] : NetworkDTO
  [NetworkRoutes] --> Middleware
  
  [NetworkController] --> [NetworkRepository]
  [NetworkController] --> mapperService

  [NetworkRepository] --> ORM : NetworkDAO
  [NetworkRepository] --> utils
}

package "Gateway Module" as GM {
  [GatewayRoutes] --> [GatewayController] : GatewayDTO
  [GatewayRoutes] --> Middleware

  [GatewayController] --> [NetworkRepository]
  [GatewayController] --> [GatewayRepository]
  [GatewayController] --> infrastructureService
  [GatewayController] --> mapperService
  
  [GatewayRepository] --> ORM : GatewayDAO
  [GatewayRepository] --> utils
}

package "Sensor Module" as SM {
  [SensorRoutes] --> [SensorController] : SensorDTO
  [SensorRoutes] --> Middleware
  
  [SensorController] --> [NetworkRepository]
  [SensorController] --> [GatewayRepository]
  [SensorController] --> [SensorRepository]
  [SensorController] --> infrastructureService
  [SensorController] --> mapperService
  
  [SensorRepository] --> ORM : SensorDAO
  [SensorRepository] --> utils
}

package "Measurements Module" as MM {
  [MeasurementsRoutes] --> [MeasurementsController] : MeasurementsDTO
  [MeasurementsRoutes] --> [MeasurementsController] : MeasurementDTO
  [MeasurementsRoutes] --> [MeasurementsController] : StatsDTO
  [MeasurementsRoutes] --> Middleware
  
  [MeasurementsController] --> [NetworkRepository]
  [MeasurementsController] --> [SensorRepository]
  [MeasurementsController] --> [MeasurementsRepository]
  [MeasurementsController] --> infrastructureService
  [MeasurementsController] --> mapperService
  [MeasurementsController] --> statsService
  [MeasurementsController] --> validationService
  [MeasurementsController] --> utils

  [MeasurementsRepository] --> ORM : MeasurementsDAO
  [MeasurementsRepository] --> utils
}

```

# Integration approach

    <Write here the integration sequence you adopted, in general terms (top down, bottom up, mixed) and as sequence

    (ex: step1: unit A, step 2: unit A+B, step 3: unit A+B+C, etc)>

    <Some steps may  correspond to unit testing (ex step1 in ex above)>

    <One step will  correspond to API testing, or testing unit route.js>

---
The approach we used was mostly mixed leaning on bottom up, 

We started with Unit Tests for individual building blocks, each member was assigned a block and later we did a refinement of said block.

**Step 1**: Unit test of services and for all repositories: User, Network, Gateway, Sensor and later for Measurement while we started routes (API) & Integration Tests. 
A first sequence of refinement started here.

**Step 2** : The controllers and routes tests came afterwards, always with the Measurement coming at last.
A second phase of refinement here to improve the coverage.

**Step 3**: Full System E2E Tests, so testing the whole lifecycle of Network, Users , 
Gateways, Sensors and always at last Measurements.
There were some incoherences (since each member did a specific file separately with his own style) 
between some files, causing almost 0 coverage in some modules, that were addressed with a final phase of refinement.

The reason of why it is described as mixed instead of full bottom up is because the 3 steps were not completely
sequential between each others, there was a lot of back and fort, sometimes also from step3 to step1 caused by the division of work



# Tests

<in the table below list the test cases defined For each test report the object tested, the test level (API, integration, unit) and the technique used to define the test case (BB/ eq partitioning, BB/ boundary, WB/ statement coverage, etc)> <split the table if needed>

| Test case name                           | Object(s) tested                                            | Test level  | Technique used                                            |
| ---------------------------------------- | ----------------------------------------------------------- | ----------- | --------------------------------------------------------- |
| User Repository Unit Tests               | UserRepository data access layer (mocked)                   | Unit        | White Box (statement coverage)                            |
| Network Repository Unit Tests            | NetworkRepository data access layer (mocked)                | Unit        | White Box (statement coverage)                            |
| Gateway Repository Unit Tests            | GatewayRepository data access layer (mocked)                | Unit        | White Box (statement coverage)                            |
| Sensor Repository Unit Tests             | SensorRepository data access layer (mocked)                 | Unit        | White Box (statement coverage)                            |
| Measurement Repository Unit Tests        | MeasurementRepository data access layer (mocked)            | Unit        | White Box (statement coverage)                            |
| Auth Service Unit Tests                  | authService JWT token generation and validation             | Unit        | White Box (statement coverage)                            |
| Error Service Unit Tests                 | errorService error DTO creation and logging                 | Unit        | White Box (statement coverage)                            |
| Mapper Service Unit Tests                | mapperService DTO creation and mapping                      | Unit        | White Box (statement coverage)                            |
| Validation Service Unit Tests            | validationService parameter parsing and validation          | Unit        | White Box (statement coverage)                            |
| Stats Service Unit Tests                 | statsService statistical calculations and outlier detection | Unit        | White Box (statement coverage)                            |
| User Controller Integration Tests        | User Controller logic                                       | Integration | White Box (statement coverage)                            |
| Network Controller Integration Tests     | Network Controller logic                                    | Integration | White Box (statement coverage)                            |
| Gateway Controller Integration Tests     | Gateway Controller logic                                    | Integration | White Box (statement coverage)                            |
| Sensor Controller Integration Tests      | Sensor Controller logic                                     | Integration | White Box (statement coverage)                            |
| Measurement Controller Integration Tests | Measurement Controller logic                                | Integration | White Box (statement coverage)                            |
| Authentication Routes Integration Tests  | Authentication API route /auth                              | Integration | White Box (statement coverage)                            |
| User Routes Integration Tests            | User API routes and middleware                              | Integration | White Box (statement coverage)                            |
| Network Routes Integration Tests         | Network API routes and middleware                           | Integration | White Box (statement coverage)                            |
| Gateway Routes Integration Tests         | Gateway API routes and middleware                           | Integration | White Box (statement coverage)                            |
| Sensor Routes Integration Tests          | Sensor API routes and middleware                            | Integration | White Box (statement coverage)                            |
| Measurement Routes Integration Tests     | Measurement API routes and middleware                       | Integration | White Box (statement coverage)                            |
| Users API E2E Tests                      | User API endpoints                                          | E2E         | Black Box (equivalence partitioning, Boundary conditions) |
| Networks API E2E Tests                   | Network API endpoints                                       | E2E         | Black Box (equivalence partitioning, Boundary conditions) |
| Gateways API E2E Tests                   | Gateway API endpoints                                       | E2E         | Black Box (equivalence partitioning, Boundary conditions) |
| Sensors API E2E Tests                    | Sensor API endpoints                                        | E2E         | Black Box (equivalence partitioning, Boundary conditions) |
| Measurements API E2E Tests               | Measurements API endpoints                                  | E2E         | Black Box (equivalence partitioning, Boundary conditions) |


# Coverage

## Coverage of FR

<Report in the following table the coverage of functional requirements and scenarios(from official requirements) >

| Functional Requirement or scenario                                     | Test(s)                                                                                 |
| ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| FR1 Authentication                                                     | 64 (authenticationRoutes - authService - UserRoutes - userse2e)                         |
| FR1.1 Authenticate user                                                | 64                                                                                      |
| FR2 Manage users                                                       | 60 (UserRepository - UserRoutes - userController - userse2e)                            |
| FR2.1 Retrieve all users                                               | 10                                                                                      |
| FR2.2 Create a new user                                                | 18                                                                                      |
| FR2.3 Retrieve a specific user                                         | 19                                                                                      |
| FR2.4 Delete a specific user                                           | 13                                                                                      |
| FR3 Manage networks                                                    | 52 (networkRepository - networkRoutes - networkController - networke2e)                 |
| FR3.1 Retrieve all networks                                            | 5                                                                                       |
| FR3.2 Create a new network                                             | 10                                                                                      |
| FR3.3 Retrieve a specific network                                      | 7                                                                                       |
| FR3.4 Update a network                                                 | 13                                                                                      |
| FR3.5 Delete a specific network                                        | 10                                                                                      |
| FR4 Manage gateways                                                    | 63 (gatewayRepository - gatewayRoutes - gatewayController - gatewaye2e)                 |
| FR4.1 Retrieve all gateways of a network                               | 10                                                                                      |
| FR4.2 Create a new gateway for a network                               | 16                                                                                      |
| FR4.3 Retrieve a specific gateway                                      | 12                                                                                      |
| FR4.4 Update a gateway                                                 | 14                                                                                      |
| FR4.5 Delete a specific gateway                                        | 11                                                                                      |
| FR5 Manage sensors                                                     | 64 (sensorRepository - sensorRoutes - sensorController - sensore2e)                     |
| FR5.1 Retrieve all sensors of a gateway                                | 7                                                                                       |
| FR5.2 Create a new sensor for a gateway                                | 12                                                                                      |
| FR5.3 Retrieve a specific sensor                                       | 11                                                                                      |
| FR5.4 Update a sensor                                                  | 19                                                                                      |
| FR5.5 Delete a specific sensor                                         | 15                                                                                      |
| FR6 Manage measurements                                                | 109 (measurementRepository - measurementRoutes - measurementController - measuremente2e |
| FR6.1 Retrieve measurements for a set of sensors of a specific network | 24                                                                                      |
| FR6.2 Retrieve statistics for a set of sensors of a specific network   | 12                                                                                      |
| FR6.3 Retrieve outliers for a set of sensors of a specific network     | 12                                                                                      |
| FR6.4 Store measurements for a specific sensor                         | 8                                                                                       |
| FR6.5 Retrieve measurements for a specific sensor                      | 18                                                                                      |
| FR6.6 Retrieve statistics for a specific sensor                        | 13                                                                                      |
| FR6.7 Retrieve outliers for a specific sensor                          | 15                                                                                      |

The discrepancy between the total of tests here (432), and the total of tests that were run (471) 
is explained by redundancies caused especially by the e2e tests, where previously already run tests
get run again to add robustness.

## Coverage white box

Report here the screenshot of coverage values obtained with jest-- coverage

![Alt text: Coverage](Coverage.png)
