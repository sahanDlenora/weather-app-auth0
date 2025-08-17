package com.assignment.weatherapp.model;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

public class CityListWrapper {

    @JsonProperty("List")
    private List<CityRaw> List;

    public List<CityRaw> getList() { return List; }
    public void setList(List<CityRaw> list) { List = list; }
}
