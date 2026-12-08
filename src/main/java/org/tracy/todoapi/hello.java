package org.tracy.todoapi;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

@RestController
public class hello {

    private final List<Team> teams = new CopyOnWriteArrayList<>();

    @GetMapping("/hello")
    public String hello(@RequestParam (name = "name", defaultValue = "world") String name) {
        return "Hello, "  + name;
    }
    @GetMapping("/members")
    public String getMembers() {
        return "Alex — Java";
    }
//    @GetMapping("/players")
//    public Player[] getPlayers() {
//        return Players.load();
//    }
//    @GetMapping("/teams")
//    public List<Team> getTeams() {
//        return teams;
//    }
//
//    @PostMapping("/teams")
//    public Team createTeam(@RequestParam("teamName") String teamName,
//                           @RequestParam("coachName") String coachName) {
//        Team team = new Team(teamName, coachName);
//        teams.add(team);
//        return team;
//
//    }

//    @PostMapping("/addPlayers")
//    public
}
