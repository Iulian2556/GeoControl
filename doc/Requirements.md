# Requirements Document - GeoControl

Date: 19/4/2025

Version: V1 - description of Geocontrol as described in the swagger

| Version number | Change       |
| ------------   | ----         |
| V1             | End of Task1 |

# Contents

- [Requirements Document - GeoControl](#requirements-document---geocontrol)
- [Contents](#contents)
- [Informal description](#informal-description)
- [Business Model](#business-model)
    - [Value Proposition \& Customer Segments](#value-proposition--customer-segments)
    - [Revenue Streams](#revenue-streams)
    - [Go-to-Market Strategy \& Key Partnerships](#go-to-market-strategy--key-partnerships)
    - [Core Focus \& Strategy](#core-focus--strategy)
- [Stakeholders](#stakeholders)
- [Context Diagram and interfaces](#context-diagram-and-interfaces)
  - [Context Diagram](#context-diagram)
  - [Interfaces](#interfaces)
- [Stories and personas](#stories-and-personas)
    - [**Actor: Admin**](#actor-admin)
    - [**Actor: Operator**](#actor-operator)
    - [**Actor: Viewer**](#actor-viewer)
    - [**Actor: Developer/Engineer** (Part of GeoControl Operational Team)](#actor-developerengineer-part-of-geocontrol-operational-team)
    - [**Actor: Support/Maintenance Team** (Part of GeoControl Operational Team)](#actor-supportmaintenance-team-part-of-geocontrol-operational-team)
    - [**Actor: Researcher/Data Analyst** (External Data User)](#actor-researcherdata-analyst-external-data-user)
- [Functional and non functional requirements](#functional-and-non-functional-requirements)
  - [Functional Requirements](#functional-requirements)
  - [Non Functional Requirements](#non-functional-requirements)
- [Use case diagram and use cases](#use-case-diagram-and-use-cases)
  - [Use case diagram](#use-case-diagram)
    - [Use case 1, UC1 : Authenticate User](#use-case-1-uc1--authenticate-user)
        - [Scenario 1.1 - Nominal Authentication](#scenario-11---nominal-authentication)
        - [Scenario 1.2 - Authentication Failure](#scenario-12---authentication-failure)
    - [Use case 2, UC2 : Manage User Accounts](#use-case-2-uc2--manage-user-accounts)
        - [Scenario 2.1 - Create Account](#scenario-21---create-account)
        - [Scenario 2.2 - Edit Account](#scenario-22---edit-account)
        - [Scenario 2.3 - Delete Account](#scenario-23---delete-account)
    - [Use case 3, UC3 : Manage User Roles](#use-case-3-uc3--manage-user-roles)
        - [Scenario 3.1– Assign Role](#scenario-31-assign-role)
        - [Scenario 3.2 – Edit Role](#scenario-32--edit-role)
        - [Scenario 3.3 – Revoke Role](#scenario-33--revoke-role)
    - [Use case 4, UC4 : Manage Networks](#use-case-4-uc4--manage-networks)
        - [Scenario 4.1 – Create Network](#scenario-41--create-network)
        - [Scenario 4.2 – Edit Network](#scenario-42--edit-network)
        - [Scenario 4.3 – Remove Network](#scenario-43--remove-network)
    - [Use case 5, UC5 : Manage Gateways](#use-case-5-uc5--manage-gateways)
        - [Scenario 5.1 – Add Gateway](#scenario-51--add-gateway)
        - [Scenario 5.2 – Edit Gateway](#scenario-52--edit-gateway)
        - [Scenario 5.3 – Remove Gateway](#scenario-53--remove-gateway)
    - [Use case 6 UC6 : Manage Sensors](#use-case-6-uc6--manage-sensors)
        - [Scenario 6.1 – Register Sensor](#scenario-61--register-sensor)
        - [Scenario 6.2 – Edit Sensor](#scenario-62--edit-sensor)
        - [Scenario 6.3 – Remove Sensor](#scenario-63--remove-sensor)
    - [Use case 7 UC7 : Manage Measurements and Statistics](#use-case-7-uc7--manage-measurements-and-statistics)
        - [Scenario 7.1 - Collect Measurements](#scenario-71---collect-measurements)
        - [Scenario 7.2 - Store Measurements](#scenario-72---store-measurements)
        - [Scenario 7.3 - Calculate Statistics](#scenario-73---calculate-statistics)
        - [Scenario 7.4 - Identify Outliers](#scenario-74---identify-outliers)
    - [Use case 8 UC8 : Display Statistics and Outliers](#use-case-8-uc8--display-statistics-and-outliers)
        - [Scenario 8.1 - Nominal Statistics Display](#scenario-81---nominal-statistics-display)
        - [Scenario 8.2 - Filter and Refine Statistics](#scenario-82---filter-and-refine-statistics)
- [Glossary](#glossary)
- [System Design](#system-design)
- [Deployment Diagram](#deployment-diagram)

# Informal description

GeoControl is a software system designed for monitoring physical and environmental variables in various contexts: from hydrogeological analyses of mountain areas to the surveillance of historical buildings, and even the control of internal parameters (such as temperature or lighting) in residential or working environments.

# Business Model

GeoControl operates on a **Software as a Service (SaaS)** model, providing clients access to its monitoring platform via recurring subscriptions. This flexible approach typically utilizes **tiered pricing based on the number of active sensors**, allowing customers to scale the service according to their specific needs and ensuring costs align with actual usage.

### Value Proposition & Customer Segments

GeoControl delivers distinct value propositions tailored to its primary customer segments:

- **Public Entities:**
  - **Segments:** Government Agencies (environmental, public safety, infrastructure), Municipalities, Civil Protection agencies.
  - **Value:** Provides high-reliability, real-time environmental and physical parameter monitoring crucial for disaster prevention, public safety, resource management, infrastructure health, and regulatory compliance. *Aggregated data insights can further support analysis, prevention, and planning efforts.*
- **Private Entities:**
  - **Segments:** Private Sector Companies (construction, real estate, manufacturing), Research Institutions, Facility Managers.
  - **Value:** Enables monitoring of physical parameters (e.g., inclination, temperature, vibration) for operational efficiency, structural health assessment, safety protocols, optimizing building/working environments, and supporting research data collection.

### Revenue Streams

The financial model relies primarily on:

- **Subscription Fees:** Core recurring revenue based on usage tiers (e.g., sensor count, feature sets).
- **Maintenance & Support Contracts:** Optional agreements for enhanced support levels.
- **Professional Services:** Potential revenue from customization, system integration, or specialized training programs.

### Go-to-Market Strategy & Key Partnerships

GeoControl reaches its target customers and operates within its ecosystem through:

- **Channels:**
  - Direct Sales Team
  - Strategic Partnerships (acting as indirect channels or collaborators)
- **Key Partnerships:**
  - Hardware Suppliers (sensors, gateways are essential)
  - System Integrators & Consultants (for deployment/customization)
  - Academic Institutions (for research collaboration)
  - Regulatory Bodies (for ensuring compliance and standards alignment)

### Core Focus & Strategy

While initially developed for demanding hydrogeological applications, GeoControl's **modular architecture** allows adaptation to diverse monitoring needs across public and private sectors. The business emphasizes **high reliability** and invests significantly in **Research & Development** to maintain technical leadership, enhance software capabilities (including analytics), and ensure system scalability.

# Stakeholders

| Stakeholder name               | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1. Commissioning Entity        | **Union of Mountain Communities of the Piedmont Region:** Initially commissioned GeoControl for managing hydrogeological states. As the originator, this entity drove foundational requirements, particularly concerning reliability and the initial monitoring context.                                                                                                                                                                                                                                                                                                                                           |
| 2. End customers/clients       | **Public Entities**: (e.g., Municipalities, Environmental Agencies, Civil Protection) Utilize GeoControl for monitoring environmental conditions (hydrogeological, structural) to support public safety, risk management, resource planning, infrastructure monitoring, and regulatory compliance.<br/>**Private Entities:** (e.g., Construction Firms, Facility Managers, Building Owners) Employ GeoControl to monitor physical parameters (inclination, temperature, vibration, etc.) for structural health assessment, operational efficiency, safety protocols, and optimizing building/working environments. |
| 3. Users                       | **Individuals interacting directly via defined roles**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 3.1 Administrators (Admin)     | Full system access, including user and network management                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| 3.2 Operators                  | Manage topology (networks, gateways, sensors) and measurements; restricted from user management.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 3.3 Viewers                    | Read-only access to consult data and topology.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 4. GeoControl Operational team | **Internal Technical & Support Staff:** Build and maintain the software, provide updates                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| 5. Partners/Suppliers          | **Hardware Manufacturers & Service Partners:** Includes Sensor/Gateway Manufacturers providing physical monitoring devices, and potentially Integration Partners who assist with system customization, deployment, and implementation for specific client needs.                                                                                                                                                                                                                                                                                                                                                   |
| 6. External Data Users         | **Parties utilizing the system's data output:** Primarily includes Environmental Researchers/Hydrogeologists using data for analysis/modeling, and Regulatory/Compliance Bodies ensuring adherence to data/security standards or using aggregated data for oversight. (Note: Facility Managers are typically End Customers or System Users).                                                                                                                                                                                                                                                                       |

# Context Diagram and interfaces

## Context Diagram

\<Define here Context diagram using UML use case diagram>

\<actors are a subset of stakeholders>

``` plantuml
title "GeoControl System - Context Diagram"

left to right direction

skinparam actorStyle awesome
skinparam rectangle {
    BorderColor Black
    BackgroundColor White
}
skinparam component {
    BorderColor Black
    BackgroundColor LightBlue
}
' Define a potential style for non-human actors if needed,
' but declare it as a standard actor first.
skinparam actor {
    BorderColor Black
    BackgroundColor<<device>> LightYellow
}

' Define Human Actors (Representing Roles)
actor Admin
actor Operator
actor Viewer

' Define System Boundary and Core Component
rectangle "System" as SystemBoundary {
    component GeoControl
}

agent "Payments Method" as PM
agent "Hardware Suppliers" as HS
actor "Maintenance & Support" as MS

' Define Interactions
' Human users interact with the system
Admin --|> GeoControl : Manages System & Users
Operator --|> GeoControl : Manages Topology & Views Data
Viewer --|> GeoControl : Views Data & Topology

' External device sends data to the system
GeoControl <|-- PM
GeoControl <|-- MS
GeoControl <|-- HS
```

## Interfaces

\<describe here each interface in the context diagram>

Actors: subset of stakeholders who interact directly with the system.

An actor is an entity external to the system  that interacts with the system to achieve a specific goal or purpose.

| Actor                        | Logical Interface                                                                                                                                                                                                    | Physical Interface                                                                                                                                                              |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Admin                        | Full GeoControl REST API, including endpoints for Authentication                                                                                                                                                     | Via a client application ( Web GUI, Desktop Application, or a curl-based Command-Line Tool ) communicating with the GeoControl server over a network using HTTP/HTTPS protocol. |
| Operator                     | A subset of the GeoControl REST API, including endpoints for Authentication, Network Management, Gateway Management, Sensor Management, and Measurement/Stats/Outlier Retrieval. Excludes User Management endpoints. | Via a client application ( Web GUI, Desktop Application, or a curl-based Command-Line Tool ) communicating with the GeoControl server over a network using HTTP/HTTPS protocol. |
| Viewer                       | A read-only subset of the GeoControl REST API that excludes User Management and modification endpoints (POST, PATCH, DELETE for topology)                                                                            | Via a client application ( Web GUI, Desktop Application ) communicating with the GeoControl server over a network using HTTP/HTTPS protocol.                                    |
| Developer/Engineer           | Source code repositories, build/deployment pipelines, testing frameworks, API documentation, development/staging environments.                                                                                       | Integrated Development Environment (IDE) and simulation/test tools                                                                                                              |
| External support/Maintenance | Troubleshooting portal, system logs, performance dashboards, alerting systems, backup/restore utilities.                                                                                                             | Remote diagnostic tools and service management interfaces                                                                                                                       |
| Researcher/Hydrogeologist    | Primarily interacts via the Viewer role's API subset for data retrieval. Utilize bulk data export features and specialized analytical query tools integrated with the system.                                        | Data export interfaces and integration with external analytical software                                                                                                        |

# Stories and personas

\<A Persona is a realistic impersonation of an actor. Define here a few personas and describe in plain text how a persona interacts with the system>

\<Persona is-an-instance-of actor>

\<stories will be formalized later as scenarios in use cases>

### **Actor: Admin**

- **Example Persona: Andrea Rossi** (IT Systems Administrator, Union of Mountain Communities)
  - Andrea is responsible for overall system security and user access management for GeoControl within the commissioning organization. He needs efficient control over users and system configuration.
- **Stories:**
  - "As Andrea (Admin), I want to create and manage user accounts with specific roles and permissions so that system access is appropriately controlled and secure."
  - "As Andrea (Admin), I want to view an audit trail of user logins and major configuration changes so that I can track system usage and maintain security oversight."
  - "As Andrea (Admin), I want to define new logical Networks in the system so that monitoring projects for different areas or clients can be organized separately."

---

### **Actor: Operator**

- **Example Personas:**
  - **Vittorio Bianchi** (Field Technician, Municipal Maintenance) - Focuses on device installation, verification, and on-site checks.
  - **Paola Verdi** (Environmental Risk Manager, Regional Agency) - Focuses on network health, data integrity, anomaly detection, and reporting.
- **Stories:**
  - "As Vittorio (Operator), I want to add new Gateways and Sensors to the system using their MAC addresses while I am on-site, so that the physical installation is immediately reflected in the software topology."
  - "As Vittorio (Operator), I want to quickly check the status and last reported measurement of a sensor via a mobile interface, so that I can verify its correct operation before leaving a remote site."
  - "As Paola (Operator), I want to receive real-time alerts or notifications when sensor readings exceed predefined outlier thresholds, so that I can promptly investigate and address potential environmental issues or hazards."
  - "As Paola (Operator), I want to view the status (e.g., last connection time) of all Gateways within a specific Network, so that I can assess the overall health of the monitoring network."

---

### **Actor: Viewer**

- **Example Persona: Ilaria Romano** (Researcher, University Geology Dept.)
  - Ilaria needs access to reliable, historical data from GeoControl for her research models. Ease of access and data export in usable formats are crucial for her work.
- **Stories:**
  - "As Ilaria (Viewer/Researcher), I want to retrieve environmental data (measurements, statistics, outliers) for specified sensors and timeframes so that I can analyze the information and use it for reporting or research publications."
  - *(Combined with Researcher story below)*

---

### **Actor: Developer/Engineer** (Part of GeoControl Operational Team)

- **Example Persona:** Greta Bianchini (Internal GeoControl Developer)
  - Greta works on enhancing the GeoControl platform, adding new features, and ensuring system stability. She needs safe ways to test and deploy code.
- **Stories:**
  - "As Greta (Developer), I want to safely deploy and test new features in a controlled environment (like staging), ensuring that any updates do not impact live data or disrupt system performance."
  - "As Greta (Developer), I want access to clear API documentation and potentially a sandbox environment, so that I can efficiently develop features that interact correctly with the system."

---

### **Actor: Support/Maintenance Team** (Part of GeoControl Operational Team)

- **Example Persona:** Simone Schiapparelli (System Operations Engineer)
  - Simone monitors the health of the deployed GeoControl instances, responds to performance issues or outages, and performs routine maintenance like backups.
- **Stories:**
  - "As Simone (Support Specialist), I want to access system performance dashboards (CPU, memory, network, database load) and diagnostic tools remotely, so that I can quickly identify and troubleshoot any performance bottlenecks or operational issues."
  - "As Simone (Support Specialist), I want to monitor system logs and receive alerts for critical system errors, so that I can proactively address problems before they impact users."

---

### **Actor: Researcher/Data Analyst** (External Data User)

- **Example Persona: Ilaria Romano** (Researcher, University Geology Dept.) - *Same persona as Viewer, but focusing on data consumption needs.*
- **Stories:**
  - "As Ilaria (Researcher), I want to download comprehensive historical measurement datasets for selected sensors and time periods in standardized formats (like CSV), so that I can conduct detailed analyses in external tools and support academic or regulatory research."
  - "As Ilaria (Researcher), I want to query and retrieve calculated statistics (mean, variance) over specific intervals, so that I can understand baseline conditions and variability for my research."

# Functional and non functional requirements

## Functional Requirements

\<In the form DO SOMETHING, or VERB NOUN, describe high level capabilities of the system>

\<they match to high level use cases>

| ID    | Description                                                                                                                            |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------- |
| FR1   | Authenticate User (via username/password, issue token)                                                                                 |
| FR2   | Manage User Accounts (Create, Retrieve, Delete users)                                                                                  |
| FR2.1 | Create User Accounts [Admin only]                                                                                                      |
| FR2.2 | Retrieve User Accounts [Admin only]                                                                                                    |
| FR2.3 | Update User Accounts [Admin only]                                                                                                      |
| FR2.4 | Delete User Accounts [Admin only]                                                                                                      |
| FR3   | Authorize Requests (Verify token validity and user role for access control)                                                            |
| FR4   | Manage Networks (Create, Retrieve, Update, Delete logical network groupings)                                                           |
| FR4.1 | Create logical network groupings [Admin, Operator only]                                                                                |
| FR4.2 | Retrieve logical network groupings                                                                                                     |
| FR4.3 | Update logical network groupings [Admin, Operator only]]                                                                               |
| FR4.4 | Delete logical network groupings [Admin, Operator only]                                                                                |
| FR5   | Manage Gateways (Create, Retrieve, Update, Delete gateways within a network)                                                           |
| FR5.1 | Create Gateways within a network [Admin, Operator only]                                                                                |
| FR5.2 | Retrieve Gateways within a network                                                                                                     |
| FR5.3 | Update Gateways within a network [Admin, Operator only]                                                                                |
| FR5.4 | Delete Gateways within a network [Admin, Operator only]                                                                                |
| FR6   | Manage Sensors (Create, Retrieve, Update, Delete sensors attached to a gateway)                                                        |
| FR6.1 | Create sensors attached to a gateway [Admin, Operator only]                                                                            |
| FR6.2 | Retrieve sensors attached to a gateway                                                                                                 |
| FR6.3 | Update sensors attached to a gateway [Admin, Operator only]                                                                            |
| FR6.4 | Delete sensors attached to a gateway [Admin, Operator only]                                                                            |
| FR7   | Collect Measurements (Receive measurement value and timestamp from gateways)                                                           |
| FR8   | Store Measurements (Persist measurements associated with the correct sensor, converting and storing timestamps in UTC ISO 8601 format) |
| FR9   | Retrieve Measurements (Allow filtering by network, sensor(s), time range; return timestamps in UTC)                                    |
| FR10  | Calculate Statistics (Compute Mean (μ), Variance (σ²) and upper/lower thresholds: μ ± 2σ)                                              |
| FR11  | Identify Outliers (measurements outside the calculated lower/upper thresholds)                                                         |
| FR12  | Retrieve Statistics (Based on GET endpoints for statistics) for specified sensor(s) and time span                                      |
| FR13  | Retrieve  Outliers (Based on GET endpoints for outliers) for specified sensor(s) and time span                                         |

## Non Functional Requirements

\<Describe constraints on functional requirements>

| ID    | Type (efficiency, reliability, ..) | Description                                                                                                                                 | Refers to                                                                                                                                                                                           |
| ----- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NFR1  | Reliability                        | Ensure no more than six measurements per year, per sensor, are lost.                                                                        | FR7 (Collect Measurements), FR8 (Store Measurements)                                                                                                                                                |
| NFR2  | Security                           | Implement token-based authentication (Bearer token in Authorization header).                                                                | FR1 (Authenticate User), FR3 (Authorize Request), and all FRs requiring authentication                                                                                                              |
| NFR3  | Security                           | Enforce Role-Based Access Control (RBAC) limiting functionality access based on assigned user roles (Admin, Operator, Viewer)               | FR2 (Manage Users), FR3 (Authorize Request), FR4 (Manage Networks), FR5 (Manage Gateways), FR6 (Manage Sensors), FR9 (Retrieve Measurements),  FR12 (Retrieve Statistics), FR13 (Retrieve Outliers) |
| NFR4  | Functionality                      | Ensure unique identification for topology elements: alphanumeric code for Networks, MAC address for Gateways and Sensors.                   | FR4 (Manage Networks), FR5 (Manage Gateways), FR6 (Manage Sensors)                                                                                                                                  |
| NFR5  | Functionality                      | Store all measurement timestamps in UTC (ISO 8601 format). Return timestamps in UTC format via the API for data consistency.                | FR7 (Collect Measurements), FR8 (Store Measurements), FR9 (Retrieve Measurements),  FR12 (Retrieve Statistics), FR13 (Retrieve Outliers)                                                            |
| NFR6  | Efficiency                         | System must efficiently handle the ingestion and storage of measurements generated every 10 minutes per sensor across all deployments.      | FR7 (Collect Measurements), FR8 (Store Measurements)                                                                                                                                                |
| NFR7  | Portability                        | The system's structure must allow commercialization and adaptation to diverse monitoring contexts beyond the initial hydrogeological scope. | NFR10 (Modularity)                                                                                                                                                                                  |
| NFR8  | Functionality/Accuracy             | Maintain an accurate software representation corresponding to physical field devices (Networks, Gateways, Sensors).                         | FR4 (Manage Networks), FR5 (Manage Gateways), FR6 (Manage Sensors)                                                                                                                                  |
| NFR9  | Usability                          | The REST API endpoints should be designed following standard conventions (e.g., RESTful principles) for ease of integration by clients.     | FR2 (Manage Users), FR4 (Manage Networks), FR5 (Manage Gateways), FR6 (Manage Sensors), FR9 (Retrieve Measurements),  FR12 (Retrieve Statistics), FR13 (Retrieve Outliers)                          |
| NFR10 | Maintainability                    | Employ a modular structure to facilitate updates and adaptation to different monitoring contexts.                                           | Entire System but more specifically : FR4 (Manage Networks), FR5 (Manage Gateways), FR6 (Manage Sensors)                                                                                            |
| NFR11 | Efficiency                         | Make sure latency are low and throughput are high                                                                                           | FR2.2 (Retrieve User Accounts), FR4.2 (Retrieve network),  FR5.2 (Retrieve Gateways), FR6.2 (Retrieve sensors), FR9 (Retrieve Measurements), FR12 (Retrieve Statistics), FR13 (Retrieve  Outliers)  |

# Use case diagram and use cases

## Use case diagram

\<define here UML Use case diagram UCD summarizing all use cases, and their relationships>

``` plantuml
title "GeoControl System - Use case diagram"

skinparam actorStyle awesome
left to right direction

actor "Admin" as A
actor "Operator" as O
actor "Viewer" as V


' ========== Gestione utenti ==========
usecase "Manage User Accounts" as UC3
usecase "Create Account" as UC3_1
usecase "Edit Account" as UC3_2
usecase "Delete Account" as UC3_3
UC3 --> UC3_1 : <<include>>
UC3 --> UC3_2 : <<include>>
UC3 --> UC3_3 : <<include>>

A --> UC3

' ========== Gestione ruoli ==========
usecase "Manage User Roles" as UC4
usecase "Assign Role" as UC4_1
usecase "Edit Role" as UC4_2
usecase "Revoke Role" as UC4_3
UC4 --> UC4_1 : <<include>>
UC4 --> UC4_2 : <<include>>
UC4 --> UC4_3 : <<include>>

A --> UC4

' ========== Gestione gateway ==========
usecase "Manage Networks" as UC5
usecase "Create Network" as UC5_1
usecase "Edit Network" as UC5_2
usecase "Remove Network" as UC5_3
UC5 --> UC5_1 : <<include>>
UC5 --> UC5_2 : <<include>>
UC5 --> UC5_3 : <<include>>

' ========== Gestione gateway ==========
usecase "Manage Gateways" as UC6
usecase "Add Gateway" as UC6_1
usecase "Edit Gateway" as UC6_2
usecase "Remove Gateway" as UC6_3
UC6 --> UC6_1 : <<include>>
UC6 --> UC6_2 : <<include>>
UC6 --> UC6_3 : <<include>>

A --> UC5
A --> UC6
O --> UC5
O --> UC6

' ========== Gestione sensori ==========
usecase "Manage Sensors" as UC7
usecase "Register Sensor" as UC7_1
usecase "Edit Sensor" as UC7_2
usecase "Remove Sensor" as UC7_3
UC7 --> UC7_1 : <<include>>
UC7 --> UC7_2 : <<include>>
UC7 --> UC7_3 : <<include>>

A --> UC7
O --> UC7

' ========== Raccolta e analisi misurazioni ==========
usecase "Manage Measurements and Statistics" as UC8
usecase "Display Statistics and Outliers" as UC9

UC8 --> UC9 : <<include>>

A --> UC9
O --> UC9
V --> UC9

' ========== Autenticazione e autorizzazione ==========
usecase "Authenticate User" as UC_Auth
UC3_1 --> UC_Auth : <<include>>
UC3_2 --> UC_Auth : <<include>>
UC3_3 --> UC_Auth : <<include>>
UC4_1 --> UC_Auth : <<include>>
UC4_2 --> UC_Auth : <<include>>
UC4_3 --> UC_Auth : <<include>>
UC5_1 --> UC_Auth : <<include>>
UC5_2 --> UC_Auth : <<include>>
UC5_3 --> UC_Auth : <<include>>
UC6_1 --> UC_Auth : <<include>>
UC6_2 --> UC_Auth : <<include>>
UC6_3 --> UC_Auth : <<include>>
UC7_1 --> UC_Auth : <<include>>
UC7_2 --> UC_Auth : <<include>>
UC7_3 --> UC_Auth : <<include>>
UC9 --> UC_Auth  : <<include>>
```

\<next describe here each use case in the UCD>

### Use case 1, UC1 : Authenticate User

| Actors Involved  | Admin, Operator, Viewer                                                |
| ---------------- | ---------------------------------------------------------------------- |
| Precondition     | User must have an existing account with valid credentials              |
| Post condition   | User is authenticated and obtains access based on their role           |
| Nominal Scenario | User provides credentials; system validates them and creates a session |
| Variants         | Password recovery or authentication with two-factor authentication     |
| Exceptions       | Incorrect credentials, locked account, or authentication system error  |

\<describe here scenarios instances of UC1>

\<a scenario is a sequence of steps that corresponds to a particular execution of one use case>

\<a scenario is a more formal description of a story>

\<only relevant scenarios should be described>

##### Scenario 1.1 - Nominal Authentication

| Scenario 1.1   |                                                          |
| -------------- | -------------------------------------------------------- |
| Precondition   | User must have valid credentials (username and password) |
| Post condition | User is logged in successfully with a valid session      |
| Step#          | Description                                              |
| 1              | User accesses the login screen                           |
| 2              | User enters credentials (username and password)          |
| 3              | System sends credentials to the authentication service   |
| 4              | Authentication service validates credentials             |
| 5              | System creates a valid session for the user              |
| 6              | User is redirected to the dashboard                      |

##### Scenario 1.2 - Authentication Failure

| Scenario 1.2   |                                                               |
| -------------- | ------------------------------------------------------------- |
| Precondition   | User enters incorrect credentials                             |
| Post condition | User is not authenticated and receives an error message       |
| Step#          | Description                                                   |
| 1              | User accesses the login screen                                |
| 2              | User enters invalid credentials (incorrect username/password) |
| 3              | System sends credentials to the authentication service        |
| 4              | Authentication service rejects the credentials                |
| 5              | System displays an error message                              |
| 6              | User can retry login or choose password recovery              |

### Use case 2, UC2 : Manage User Accounts

| Actors Involved  | Admin                                                                                                                                                       |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Precondition     | The user is authenticated and has access to the user management interface                                                                                   |
| Post condition   | The user account has been successfully created, modified, or deleted                                                                                        |
| Nominal Scenario | The user accesses the user management interface, selects an action (create, modify, delete), and completes the operation, which is confirmed by the system. |
| Variants         | Partial modification of user data; soft deletion (deactivation) instead of complete deletion                                                                |
| Exceptions       | Invalid or missing user data                                                                                                                                |

##### Scenario 2.1 - Create Account

| Scenario 2.1   |                                                           |
| -------------- | --------------------------------------------------------- |
| Precondition   | User is authenticated and has admin privileges            |
| Post condition | A new user account is successfully created                |
| Step#          | Description                                               |
| 1              | Admin accesses the user account management interface      |
| 2              | Admin selects the option to create a new account          |
| 3              | Admin enters user details (e.g., name, email, role, etc.) |
| 4              | System validates the inputs                               |
| 5              | System creates the new user account                       |
| 6              | A confirmation message is displayed                       |

##### Scenario 2.2 - Edit Account

| Scenario 2.2   |                                                                     |
| -------------- | ------------------------------------------------------------------- |
| Precondition   | User is authenticated and has admin privileges                      |
| Post condition | User account details are updated successfully                       |
| Step#          | Description                                                         |
| 1              | Admin accesses the user account management interface                |
| 2              | Admin selects an existing user account                              |
| 3              | Admin modifies user account details (e.g., name, role, email, etc.) |
| 4              | System validates the modifications                                  |
| 5              | System updates the user account                                     |
| 6              | A confirmation message is displayed                                 |

##### Scenario 2.3 - Delete Account

| Scenario 2.3   |                                                      |
| -------------- | ---------------------------------------------------- |
| Precondition   | User is authenticated and has admin privileges       |
| Post condition | The selected user account is successfully deleted    |
| Step#          | Description                                          |
| 1              | Admin accesses the user account management interface |
| 2              | Admin selects a user account to delete               |
| 3              | System prompts for confirmation                      |
| 4              | Admin confirms the deletion                          |
| 5              | System deletes the user account                      |
| 6              | A confirmation message is displayed                  |

### Use case 3, UC3 : Manage User Roles

| Actors Involved  | Admin                                                                                                                                             |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Precondition     | The user is authenticated as Admin                                                                                                                |
| Post condition   | The role has been assigned, changed, or revoked for a user                                                                                        |
| Nominal Scenario | The Admin selects “Manage User Roles,” chooses an action (assign, modify, revoke), and completes the operation, which is validated and confirmed. |
| Variants         | Partial modification of role permissions; temporary revocation                                                                                    |
| Exceptions       | Non-existing user; insufficient permissions; invalid role                                                                                         |

##### Scenario 3.1– Assign Role

| Scenario 3.1   |                                                               |
| -------------- | ------------------------------------------------------------- |
| Precondition   | User is authenticated and has admin privileges                |
| Post condition | The selected role is correctly assigned to the specified user |
| Step#          | Description                                                   |
| 1              | Admin accesses the user management interface                  |
| 2              | Admin selects the user to assign a role to                    |
| 3              | Admin selects the role to be assigned                         |
| 4              | System validates the request                                  |
| 5              | System assigns the role to the user                           |
| 6              | Confirmation message is displayed                             |

##### Scenario 3.2 – Edit Role

| Scenario 3.2   |                                                |
| -------------- | ---------------------------------------------- |
| Precondition   | User is authenticated and has admin privileges |
| Post condition | The selected user's role is updated            |
| Step#          | Description                                    |
| 1              | Admin accesses the role management section     |
| 2              | Admin selects a user with an existing role     |
| 3              | Admin selects a new role                       |
| 4              | System checks permission validity              |
| 5              | System updates the role assignment             |
| 6              | Confirmation is displayed                      |

##### Scenario 3.3 – Revoke Role

| Scenario 3.3   |                                                   |
| -------------- | ------------------------------------------------- |
| Precondition   | User is authenticated and has admin privileges    |
| Post condition | The user no longer has the revoked role           |
| Step#          | Description                                       |
| 1              | Admin accesses the user role management interface |
| 2              | Admin selects the user and the role to revoke     |
| 3              | System asks for confirmation                      |
| 4              | Admin confirms the action                         |
| 5              | System removes the role assignment                |
| 6              | Confirmation message is shown                     |

### Use case 4, UC4 : Manage Networks

| Actors Involved  | Admin, Operator                                                                                                                                           |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Precondition     | The user is authenticated and authorized to manage networks                                                                                               |
| Post condition   | The network has been created, modified, or removed                                                                                                        |
| Nominal Scenario | The user accesses the network management interface, selects an action (create, modify, remove), and executes the request. The system confirms the update. |
| Variants         | Changing only the name or description of the network; logical removal                                                                                     |
| Exceptions       | Invalid network data; network not found; access denied                                                                                                    |

##### Scenario 4.1 – Create Network

| Scenario 4.1   |                                                              |
| -------------- | ------------------------------------------------------------ |
| Precondition   | User is authenticated and authorized                         |
| Post condition | A new network is created and visible in the system           |
| Step#          | Description                                                  |
| 1              | Operator/Admin accesses the network management section       |
| 2              | User selects the option to create a new network              |
| 3              | User enters network name, parameters, and associated details |
| 4              | System validates inputs                                      |
| 5              | System creates the new network                               |
| 6              | The new network is listed                                    |

##### Scenario 4.2 – Edit Network

| Scenario 4.2   |                                                     |
| -------------- | --------------------------------------------------- |
| Precondition   | User is authenticated and has access to the network |
| Post condition | Network attributes are updated correctly            |
| Step#          | Description                                         |
| 1              | User accesses network management                    |
| 2              | User selects an existing network                    |
| 3              | User updates name, properties, or parameters        |
| 4              | System validates modifications                      |
| 5              | System updates the network                          |
| 6              | Changes are reflected in the network list           |

##### Scenario 4.3 – Remove Network

| Scenario 4.3   |                                                                    |
| -------------- | ------------------------------------------------------------------ |
| Precondition   | User is authenticated and the network has no critical dependencies |
| Post condition | The selected network is removed from the system                    |
| Step#          | Description                                                        |
| 1              | User enters network management interface                           |
| 2              | User selects a network to remove                                   |
| 3              | System checks if deletion is safe                                  |
| 4              | User confirms deletion                                             |
| 5              | System removes the network                                         |
| 6              | Confirmation is shown                                              |

### Use case 5, UC5 : Manage Gateways

| Actors Involved  | Admin, Operator                                                                                                                                             |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Precondition     | The user is authenticated and authorized to manage gateways                                                                                                 |
| Post condition   | The gateway has been added, modified, or removed                                                                                                            |
| Nominal Scenario | The user accesses the gateway management interface, selects an action (add, modify, remove), and completes the operation, which is confirmed by the system. |
| Variants         | Changing the network assigned to the gateway; logical removal                                                                                               |
| Exceptions       | Gateway already exists/not found; network error                                                                                                             |

##### Scenario 5.1 – Add Gateway

| Scenario 5.1   |                                                           |
| -------------- | --------------------------------------------------------- |
| Precondition   | User is authenticated and has permissions                 |
| Post condition | A new gateway is added and visible in the system          |
| Step#          | Description                                               |
| 1              | User accesses the gateway management interface            |
| 2              | User selects the option to add a new gateway              |
| 3              | User inputs gateway ID, network association, and metadata |
| 4              | System validates input                                    |
| 5              | Gateway is registered in the system                       |
| 6              | The gateway appears in the list                           |

##### Scenario 5.2 – Edit Gateway

| Scenario 5.2   |                                              |
| -------------- | -------------------------------------------- |
| Precondition   | User is authenticated and the gateway exists |
| Post condition | Gateway properties are updated correctly     |
| Step#          | Description                                  |
| 1              | User enters gateway management               |
| 2              | User selects the gateway to edit             |
| 3              | User updates the fields                      |
| 4              | System checks and applies changes            |
| 5              | Updated information is saved                 |
| 6              | Confirmation message is shown                |

##### Scenario 5.3 – Remove Gateway

| Scenario 5.3   |                                                     |
| -------------- | --------------------------------------------------- |
| Precondition   | User is authenticated and the gateway is not in use |
| Post condition | Gateway is deleted from the system                  |
| Step#          | Description                                         |
| 1              | User accesses the list of gateways                  |
| 2              | User selects a gateway to remove                    |
| 3              | System verifies that the gateway can be deleted     |
| 4              | User confirms the deletion                          |
| 5              | Gateway is removed                                  |
| 6              | System updates the list                             |

### Use case 6 UC6 : Manage Sensors

| Actors Involved  | Admin, Operator                                                                                                                                             |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Precondition     | The user is authenticated and has rights to manage gateways and sensors                                                                                     |
| Post condition   | The sensor has been registered, modified, or removed                                                                                                        |
| Nominal Scenario | The user accesses the sensor management interface, selects an action (register, modify, remove), and completes the request. The system confirms the update. |
| Variants         | Change of name/unit of measurement only; logical removal                                                                                                    |
| Exceptions       | Sensor not recognized; invalid associated gateway                                                                                                           |

##### Scenario 6.1 – Register Sensor

| Scenario 6.1   |                                                        |
| -------------- | ------------------------------------------------------ |
| Precondition   | User is authenticated and a gateway is associated      |
| Post condition | Sensor is registered in the system                     |
| Step#          | Description                                            |
| 1              | User accesses the sensor management interface          |
| 2              | User selects the option to register a new sensor       |
| 3              | User inputs sensor ID, type, and gateway association   |
| 4              | System checks for duplicates and validates information |
| 5              | Sensor is registered                                   |
| 6              | Sensor appears in the list                             |

##### Scenario 6.2 – Edit Sensor

| Scenario 6.2   |                                             |
| -------------- | ------------------------------------------- |
| Precondition   | User is authenticated and the sensor exists |
| Post condition | Sensor properties are updated               |
| Step#          | Description                                 |
| 1              | User opens sensor management                |
| 2              | User selects the sensor to edit             |
| 3              | User modifies sensor metadata               |
| 4              | System validates changes                    |
| 5              | Updates are saved                           |
| 6              | Confirmation is shown                       |

##### Scenario 6.3 – Remove Sensor

| Scenario 6.3   |                                                           |
| -------------- | --------------------------------------------------------- |
| Precondition   | User is authenticated and the sensor is not actively used |
| Post condition | Sensor is removed from the system                         |
| Step#          | Description                                               |
| 1              | User opens the sensor list                                |
| 2              | User selects the sensor to delete                         |
| 3              | System checks if the sensor can be removed                |
| 4              | User confirms deletion                                    |
| 5              | System deletes the sensor                                 |
| 6              | Updated list is displayed                                 |

### Use case 7 UC7 : Manage Measurements and Statistics

| Actors Involved  |                                                                                          |
| ---------------- | ---------------------------------------------------------------------------------------- |
| Precondition     | Gateway send measurements                                                                |
| Post condition   | Measurements are stored, statistics are computed, and outliers are identified            |
| Nominal Scenario | The system receives measurements, stores them, computes statistics, and detects outliers |
| Variants         | Periodic batch upload instead of real-time collection; different statistical models      |
| Exceptions       | Malformed measurement data; database unavailable; statistical computation error          |

##### Scenario 7.1 - Collect Measurements

| Scenario 7.1   |                                                                        |
| -------------- | ---------------------------------------------------------------------- |
| Precondition   | Sensors are active and properly connected to their respective gateways |
| Post condition | Measurements are successfully collected from the sensors               |
| Step#          | Description                                                            |
| 1              | System initiates a request to all connected sensors                    |
| 2              | Sensors transmit data to their associated gateways                     |
| 3              | Gateways relay the data to the system                                  |
| 4              | System aggregates the collected measurements                           |
| 5              | Confirmation of successful collection is logged                        |

##### Scenario 7.2 - Store Measurements

| Scenario 7.2   |                                                           |
| -------------- | --------------------------------------------------------- |
| Precondition   | Measurement data has been successfully collected          |
| Post condition | Measurement data is stored securely in the database       |
| Step#          | Description                                               |
| 1              | System receives collected measurement data                |
| 2              | System validates the integrity and format of the data     |
| 3              | System writes the data to the appropriate database tables |
| 4              | System ensures data is indexed for efficient retrieval    |
| 5              | A confirmation log is created for the stored data         |

##### Scenario 7.3 - Calculate Statistics

| Scenario 7.3   |                                                                         |
| -------------- | ----------------------------------------------------------------------- |
| Precondition   | Measurement data is stored in the database                              |
| Post condition | Statistical calculations are performed and results are available        |
| Step#          | Description                                                             |
| 1              | User accesses the statistics calculation interface                      |
| 2              | User selects the data set or parameters for calculation                 |
| 3              | System retrieves the relevant measurement data from the database        |
| 4              | System performs statistical calculations (e.g., mean, median, variance) |
| 5              | System displays the calculated statistics to the user                   |

##### Scenario 7.4 - Identify Outliers

| Scenario 7.4   |                                                                    |
| -------------- | ------------------------------------------------------------------ |
| Precondition   | Statistical calculations have been performed                       |
| Post condition | Outliers are identified and highlighted for review                 |
| Step#          | Description                                                        |
| 1              | User accesses the outlier identification interface                 |
| 2              | User specifies parameters or thresholds for outlier detection      |
| 3              | System analyzes the statistical data                               |
| 4              | System flags measurements that fall outside the defined thresholds |
| 5              | System presents the identified outliers to the user                |

### Use case 8 UC8 : Display Statistics and Outliers

| Actors Involved  | Admin, Operator, Viewer                                                                                     |
| ---------------- | ----------------------------------------------------------------------------------------------------------- |
| Precondition     | User must be authenticated and have access privileges                                                       |
| Post condition   | Statistics and any identified outliers are successfully displayed                                           |
| Nominal Scenario | User accesses the statistics interface, selects the dataset, and views the computed statistics and outliers |
| Variants         | Filtering and refining statistics before displaying                                                         |
| Exceptions       | Dataset not found, insufficient permissions, or data processing errors                                      |

##### Scenario 8.1 - Nominal Statistics Display

| Scenario 8.1   |                                                          |
| -------------- | -------------------------------------------------------- |
| Precondition   | User is authenticated and has access privileges          |
| Post condition | Statistical data and outliers are displayed successfully |
| Step#          | Description                                              |
| 1              | User accesses the statistics display interface           |
| 2              | User selects the data set or category to analyze         |
| 3              | System retrieves the requested data                      |
| 4              | System processes the data and computes statistics        |
| 5              | System displays statistics and highlights any outliers   |
| 6              | User views the results                                   |

##### Scenario 8.2 - Filter and Refine Statistics

| Scenario 8.2   |                                                                     |
| -------------- | ------------------------------------------------------------------- |
| Precondition   | User is authenticated and has access privileges                     |
| Post condition | Filtered and refined statistical results are displayed successfully |
| Step#          | Description                                                         |
| 1              | User accesses the statistics display interface                      |
| 2              | User applies filters or specifies criteria for analysis             |
| 3              | System retrieves and refines the data based on the filters          |
| 4              | System processes the filtered data and computes refined statistics  |
| 5              | System displays filtered and refined statistics                     |
| 6              | User views the results                                              |

# Glossary

\<use UML class diagram to define important terms, or concepts in the domain of the application, and their relationships>

\<concepts must be used consistently all over the document, ex in use cases, requirements etc>

``` plantuml
title "GeoControl System - Glossary"

enum UserType {
  Admin
  Operator
  Viewer
}

class User {
  + username 
  + password
  + type: UserType
  + token
}

class Network {
  + code
  + name
  + description 
}

class Gateway {
  + macAddress
  + name
  + description
}

class Sensor {
  + macAddress
  + name
  + description
  + variable
  + unit
}

class Timestamp {
  + format_ISO_8601
}

class Measurement {
  + createAt: Timestamp 
  + value
  + isOutlier: boolean
}

class Measurements {}

class Stats {
  + startDate: Timestamp 
  + endDate: Timestamp 
  + mean
  + variance
  + upperThreshold
  + lowerThreshold
}

Network "1" -- "*" Gateway : contains >
Gateway "1" -- "*" Sensor : connects >
Sensor "1" -- "*" Measurement : do >

Gateway "*" -- "*" Measurements : sends measurements
Measurements "1" -- "*" Stats : calculates >

note bottom of UserType {
  - Admin: has full access to all resources.
  - Operator: manage networks,
  gateways, sensors, and insert measurements.
  - The Viewer role can only consult 
  data (read-only operations).
}

note bottom of User {
  token is generate 
  every new user session
}

note left of Network {
  A logical grouping that acts as a 
  container for multiple gateways 
  (and their associated sensors).
} 

note left of Gateway {
  A physical device equipped with a 
  network interface and connected through 
  it to the GeoControl system.
  
  Performs the digital conversion of data
  from the sensors and transmits 
  them over the network.
}

note left of Sensor { 
  The physical device that actually measures 
  the physical quantity every 10 minutes.

  Communicates exclusively with its 
  reference gateway via a serial connection, 
  sending the measured value and a timestamp.
}

note bottom of Timestamp { 
  The timestamp corresponds to
  the exact moment of measurement. 
  
  Sensors send the date in ISO 8601 
  format with their local timezone.
  
  The system converts and stores the 
  timestamp in ISO 8601 format 
  using the UTC timezone.
}
```

# System Design

\<describe here system design>

\<must be consistent with Context diagram>

``` plantuml
title "GeoControl System - System Design"

class "GeoControl System" as GCS

class "Authentication Service" as AutS {
  + F1 User_Authentication()
}

class "User Management Service" as UMS {
  + F2 Manage User Accounts()
  + FR4 Manage User Roles()
}

class "API Service" as API {
  + FR3 Authorize Requests()
}

class "Topology Management Service" as TMS {  
  + FR5 Manage Networks()
  + FR6 Manage Gateways()
  + FR7 Manage Sensors()
}
  
class "Measurement Collection Service" as MCS {
  + FR8 Collect Measurements()
}

class "Analysis Service" as AS {
  + FR10 Calculate Statistics()
  + FR11 Identify Outliers()
  + FR12 Retrieve Statistics and Outliers()
}

class "Storage Service" as SS {
  + FR9 Store Measurements()
}

class "Gateway"
class "Sensor"

GCS o-- AutS
GCS o-- API
GCS o-- Gateway
Gateway -- Sensor

API -- AutS
API -- UMS
API -- TMS
API -- AS

TMS -- MCS
MCS -- SS
AS -- SS
UMS -- SS
AutS -- SS

Gateway --> MCS: send measurements
```

The GeoControl system uses a microservices architecture with a central API Gateway to manage interactions between clients and services:

- API Gateway: routes authenticated requests to the appropriate service.
- Authentication Service: validates user credentials and generates tokens.
- User Management Service: handles account creation, role assignment, and access control.
- Topology Management Service: configures networks, gateways, and sensors.
- Measurement Collection Service: receives sensor data from gateways, and stores it via the Storage Service.
- Analysis Service: computes statistics and identifies outliers using stored measurements.
- Storage Service: manages data persistence.

# Deployment Diagram

\<describe here deployment diagram >

``` plantuml
title "GeoControl System - Deployment Diagram"

cloud "Cloud"{
  node "Authentication System" as AutS {
    artifact "user authentication + token generation"
  } 

  node "User Management System" as UMS {
    artifact "CRUD operation" as UMS_crud
  }

  node "Topology Management System" as TMS {
    node Network
    
    artifact "CRUD operation" as TMS_crud
    artifact "Synchronization" as TMS_sync
    artifact "Timestamp conversion" as TMS_TC
  }

  node "Storage Service" as SS {
    component "ORM" as ORM
    database "Database" as DB
    ORM -- DB
  }

  node "Analysis Service" as AS {
    artifact "compute Stats"
  }

  node API
}

node "Field Devices" {
  component Gateway
  component Sensor
}

TMS_crud --> TMS_sync
Gateway "m" --> Network: belongs to
Sensor "n" --> Gateway: connected via serial interface

Gateway --> TMS_TC
TMS_TC --> ORM: sends measure
AS -- ORM: retrieve measures 
UMS -- ORM 
AutS -- ORM

AutS --> API
API --> UMS: only the Admin User
API --> TMS
API --> AS
```

The GeoControl system is deployed across cloud (for services) and field devices (for hardware).

Cloud Components:

- Authentication System: handles authentication and token generation.
- User Management System: provides CRUD operations for user accounts and roles (Admin access only via API).
- Topology Management System: manages networks, gateways, and sensors, including synchronization and timestamp conversion (UTC).
- Measurement Collection Service: aggregates and validates data from gateways before storage.
- Storage Service: Uses a database with a ORM for secure, efficient queries.
- Analysis Service: Computes statistics (mean, variance) and identifies outliers via thresholds.
- API Gateway: Routes requests to services and enforces rate limiting.

Field Components:

- Gateways: Physical devices connected to sensors, transmitting data to the cloud over HTTPS.
- Sensors: Measure variables (e.g., temperature) every 10 minutes and send data to gateways.
