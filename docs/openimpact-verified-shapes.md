# Verified Open Impact request/response shapes (read-only, real traffic, 2026-12-05)
Auth: header Authorization = session GUID, found in localStorage key "token" (GUID pattern scan works). Content-Type application/json. Page origin required (Cloudflare).
Groups: POST /public/group/listwithfilter (also /group/listwithfilter?page_index=1&page_size=20)
  body: {ExcludedClientUrls:[...], ProfileIdsList:[id], PageIndex:1, PageSize:200, IncludeMasterItems:true, IncludeAssociations:true, IncludeAddresses:true, IncludePublic:true, ExcludedGroupTypeIdsList:[7,8,11], MasterItemEntryIdsList:[], MasterItemFilterOperator:"or"}
  The v1 body ({PageNumber,PageSize}) was wrong: the API answers 400 InvalidParam. Use PageIndex.
  response: {Data:null, Items:[...], TotalCount}; item id field is "Id" (not GroupID), name "Groupname", tagline "BriefDescription", "IsPublic", "GroupTypeID", "ClientUrl".
Projects: POST /public/projecti/listwithfilter
  body: {ClientUrls:["https://impact.openfuturecoalition.org/"], ExcludedClientUrls:[...], ProfileIdsList:[id], PageIndex:1, PageSize:100, IncludeMasterItems:true, IncludeAssociations:true, IncludeAddresses:true, ExcludedProjectWorkflowIdsList:[13,10,14], ShowAllOrgs:-1}
  item: Id, Title (display title; Name is the template "OFC General Project"), GroupId, IsPublic, Startdate/Enddate as "/Date(ms)/", Status.
EG org member id 1474: 1 public group, 3 public projects.
