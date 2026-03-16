import Map "mo:core/Map";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Int "mo:core/Int";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import List "mo:core/List";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  type TransactionType = {
    #topup;
    #send;
    #receive;
    #billPayment;
  };

  type Transaction = {
    id : Text;
    transactionType : TransactionType;
    amount : Nat;
    counterparty : ?Principal;
    description : Text;
    timestamp : Int;
  };

  module Transaction {
    public func compareByTimestamp(tx1 : Transaction, tx2 : Transaction) : Order.Order {
      Int.compare(tx1.timestamp, tx2.timestamp);
    };
  };

  type BillCategory = {
    #mobile;
    #electricity;
    #water;
    #internet;
  };

  type Contact = {
    principal : Principal;
    nickname : Text;
  };

  module Contact {
    public func compareByNickname(contact1 : Contact, contact2 : Contact) : Order.Order {
      Text.compare(contact1.nickname, contact2.nickname);
    };
  };

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type UserProfile = {
    displayName : Text;
  };

  let transactionState = Map.empty<Principal, List.List<Transaction>>();
  let contacts = Map.empty<Principal, List.List<Contact>>();
  let balances = Map.empty<Principal, Nat>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Unique ID generator
  func generateUniqueId() : Text {
    let timestamp = Time.now().toText();
    "id-".concat(timestamp);
  };

  // Wallet Management
  public shared ({ caller }) func topUpWallet(amount : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can top up wallets");
    };

    let currentBalance = switch (balances.get(caller)) {
      case (null) { 0 };
      case (?balance) { balance };
    };

    balances.add(caller, currentBalance + amount);

    let transaction : Transaction = {
      id = generateUniqueId();
      transactionType = #topup;
      amount;
      counterparty = null;
      description = "Wallet Topup";
      timestamp = Time.now();
    };

    addTransaction(caller, transaction);
  };

  public query ({ caller }) func getWalletBalance() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view wallet balance");
    };

    switch (balances.get(caller)) {
      case (null) { 0 };
      case (?balance) { balance };
    };
  };

  // Money Transfers
  public shared ({ caller }) func sendMoney(to : Principal, amount : Nat, description : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send money");
    };

    if (caller == to) {
      Runtime.trap("Cannot send money to yourself");
    };

    let senderBalance = switch (balances.get(caller)) {
      case (null) { 0 };
      case (?balance) { balance };
    };

    if (amount > senderBalance) {
      Runtime.trap("Insufficient balance");
    };

    // Update balances
    balances.add(caller, senderBalance - amount);
    let receiverBalance = switch (balances.get(to)) {
      case (null) { 0 };
      case (?balance) { balance };
    };
    balances.add(to, receiverBalance + amount);

    // Record transactions
    let sendTransaction : Transaction = {
      id = generateUniqueId();
      transactionType = #send;
      amount;
      counterparty = ?to;
      description;
      timestamp = Time.now();
    };

    let receiveTransaction : Transaction = {
      id = generateUniqueId();
      transactionType = #receive;
      amount;
      counterparty = ?caller;
      description;
      timestamp = Time.now();
    };

    addTransaction(caller, sendTransaction);
    addTransaction(to, receiveTransaction);
  };

  // Transaction History
  public query ({ caller }) func getTransactionHistory() : async [Transaction] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view transaction history");
    };

    switch (transactionState.get(caller)) {
      case (null) { [] };
      case (?transactions) {
        transactions.toArray().sort(Transaction.compareByTimestamp);
      };
    };
  };

  // Bill Payments
  public shared ({ caller }) func payBill(category : BillCategory, amount : Nat, description : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can pay bills");
    };

    let currentBalance = switch (balances.get(caller)) {
      case (null) { 0 };
      case (?balance) { balance };
    };

    if (amount > currentBalance) {
      Runtime.trap("Insufficient balance");
    };

    balances.add(caller, currentBalance - amount);

    let transaction : Transaction = {
      id = generateUniqueId();
      transactionType = #billPayment;
      amount;
      counterparty = null;
      description;
      timestamp = Time.now();
    };

    addTransaction(caller, transaction);
  };

  // User Profile
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  // Contacts
  public shared ({ caller }) func addContact(contactPrincipal : Principal, nickname : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add contacts");
    };

    let newContact : Contact = {
      principal = contactPrincipal;
      nickname;
    };

    let existingContacts = switch (contacts.get(caller)) {
      case (null) { List.empty<Contact>() };
      case (?list) { list };
    };

    existingContacts.add(newContact);
    contacts.add(caller, existingContacts);
  };

  public query ({ caller }) func getContacts() : async [Contact] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view contacts");
    };

    switch (contacts.get(caller)) {
      case (null) { [] };
      case (?contactsList) {
        contactsList.toArray().sort(Contact.compareByNickname);
      };
    };
  };

  public shared ({ caller }) func removeContact(contactPrincipal : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove contacts");
    };

    let updatedContacts = switch (contacts.get(caller)) {
      case (null) { List.empty<Contact>() };
      case (?existingContacts) {
        existingContacts.filter(func(contact) { contact.principal != contactPrincipal });
      };
    };

    contacts.add(caller, updatedContacts);
  };

  func addTransaction(user : Principal, transaction : Transaction) {
    let existingTransactions = switch (transactionState.get(user)) {
      case (null) { List.empty<Transaction>() };
      case (?list) { list };
    };

    existingTransactions.add(transaction);
    transactionState.add(user, existingTransactions);
  };
};
